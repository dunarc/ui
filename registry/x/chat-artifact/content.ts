import type { XArtifact } from './types';

const extensions: Record<string, string> = { html: 'html', markdown: 'md', javascript: 'js', typescript: 'ts', bash: 'sh' };

/** The language to colour the code in. */
export const langOf = (artifact: XArtifact): string => artifact.lang ?? (artifact.kind === 'html' ? 'html' : artifact.kind === 'markdown' ? 'md' : '');

/** The name of the downloaded file, such as open-house-page.html. */
export function filenameOf(artifact: XArtifact): string {
    const name = artifact.title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    const lang = langOf(artifact);

    return artifact.filename ?? `${name || 'file'}.${(extensions[lang] ?? lang) || 'txt'}`;
}

/**
 * The code with a plus before each line that is new since the version before, as the code block reads changes.
 * Undefined when nothing is new, or when nothing stayed the same, as marks would then say nothing.
 */
export function markNew(before: string, after: string): string | undefined {
    const clean = (text: string) => text.replace(/\r\n/g, '\n').replace(/^\n+|\s+$/g, '').split('\n');
    const old = clean(before);
    const lines = clean(after);
    let start = 0;
    let end = 0;

    while (start < Math.min(old.length, lines.length) && old[start] === lines[start]) {
        start += 1;
    }

    while (end < Math.min(old.length, lines.length) - start && old[old.length - 1 - end] === lines[lines.length - 1 - end]) {
        end += 1;
    }

    const from = old.slice(start, old.length - end);
    const to = lines.slice(start, lines.length - end);
    const kept = new Set<number>();

    // The longest run of lines both have, in order. Very long changes are marked whole, as this takes a table of both.
    if (from.length * to.length <= 1_000_000) {
        const table = Array.from({ length: from.length + 1 }, () => new Uint32Array(to.length + 1));

        for (let a = from.length - 1; a >= 0; a -= 1) {
            for (let b = to.length - 1; b >= 0; b -= 1) {
                table[a]![b] = from[a] === to[b] ? table[a + 1]![b + 1]! + 1 : Math.max(table[a + 1]![b]!, table[a]![b + 1]!);
            }
        }

        for (let a = 0, b = 0; a < from.length && b < to.length;) {
            if (from[a] === to[b]) {
                kept.add(start + b);
                a += 1;
                b += 1;
            } else if (table[a + 1]![b]! >= table[a]![b + 1]!) {
                a += 1;
            } else {
                b += 1;
            }
        }
    }

    const isNew = lines.map((_, index) => index >= start && index < lines.length - end && !kept.has(index));

    return isNew.includes(true) && isNew.includes(false) ? lines.map((line, index) => `${isNew[index] ? '+' : ' '}${line}`).join('\n') : undefined;
}

/**
 * Goes into the page being previewed. It tells the panel when the page breaks while it loads, and opens links in a new tab,
 * so the preview stays. All on one line, so the line numbers in an error are still the page's own.
 */
const script = `<script>(()=>{const tell=(message,line)=>{if(document.readyState!=='complete')parent.postMessage({xArtifactError:String(message),line},'*')};addEventListener('error',(e)=>{if(e.message)tell(e.message,e.lineno)});addEventListener('unhandledrejection',(e)=>tell(e.reason&&e.reason.message||e.reason));addEventListener('click',(e)=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||a.getAttribute('href').startsWith('#'))return;e.preventDefault();if(/^https?:/.test(a.href))open(a.href,'_blank','noopener')})})()</script>`;

export function framePage(html: string): string {
    const [, doctype = ''] = /^(\s*<!doctype[^>]*>)/i.exec(html) ?? [];

    return `${doctype || '<!doctype html>'}${script}${html.slice(doctype.length)}`;
}
