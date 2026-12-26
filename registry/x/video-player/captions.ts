import type { XVideoLine } from './types';

/** 00:01:05.200 or 01:05.200 as seconds. */
function secondsOf(stamp: string): number {
    return stamp
        .replace(',', '.')
        .split(':')
        .reduce((total, part) => total * 60 + Number(part), 0);
}

const entities: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&lrm;': '', '&rlm;': '' };

/** How a tag goes on after its "<": a name, a slash, a time or nothing. "I <3 you" and "5 < 6" are words. */
const tagStart = /^(?:$|[/!a-z]|\d+:)/i;

/** Leaves out a tag, up to its ">". One that never closes goes to the end, as in the browser's own captions. */
function withoutTag(part: string): string {
    if (!tagStart.test(part)) {
        return `<${part}`;
    }

    const end = part.indexOf('>');

    return end === -1 ? '' : part.slice(end + 1);
}

/** The words alone, without tags such as <v Grace> or <i>. */
export function plainText(cue: string): string {
    const [before = '', ...parts] = cue.split('<');

    return [before, ...parts.map(withoutTag)]
        .join('')
        .replace(/&(?:amp|lt|gt|nbsp|lrm|rlm);/g, (entity) => entities[entity]!)
        .trim();
}

/** The lines of a WebVTT file. SRT files, which are nearly the same, work too. */
export function parseCaptions(file: string): XVideoLine[] {
    return file
        .replace(/\r\n?/g, '\n')
        .split(/\n{2,}/)
        .flatMap((block) => {
            const rows = block.trim().split('\n');
            const at = rows.findIndex((row) => row.includes('-->'));
            const [start, end] = /([\d:.,]+)\s+-->\s+([\d:.,]+)/.exec(rows[at] ?? '')?.slice(1) ?? [];
            const text = plainText(rows.slice(at + 1).join(' '));

            return start && end && text ? [{ start: secondsOf(start), end: secondsOf(end), text }] : [];
        });
}
