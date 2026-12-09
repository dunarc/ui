import { lexer, type Token, type Tokens } from 'marked';
import { h, type VNode, type VNodeArrayChildren } from 'vue';
import { XCode } from '@/components/x/code-block';
import { XChatCitation, type XChatSource } from '@/components/x/chat-sources';

interface Options {
    sources: XChatSource[];
    /** Level of a "#" heading in the answer, so answers fit under the page's own headings. */
    headingLevel: number;
}

const safeLink = (href: string) => /^(https?:|mailto:|\/|#)/i.test(href);
const external = (href: string) => /^https?:/i.test(href);

/** Turns [1] into a link to the first source, when there is one. */
function withCitations(text: string, options: Options): VNodeArrayChildren {
    if (!options.sources.length) {
        return [text];
    }

    return text.split(/(\[\d{1,2}\])/).map((piece) => {
        const number = /^\[(\d{1,2})\]$/.exec(piece)?.[1];
        const source = number ? options.sources[Number(number) - 1] : undefined;

        return source ? h(XChatCitation, { number: Number(number), source }) : piece;
    });
}

function inline(tokens: Token[] | undefined, options: Options): VNodeArrayChildren {
    return (tokens ?? []).map((token): VNode | VNodeArrayChildren | string => {
        switch (token.type) {
            case 'strong':
                return h('strong', { class: 'font-semibold' }, inline(token.tokens, options));
            case 'em':
                return h('em', inline(token.tokens, options));
            case 'del':
                return h('del', inline(token.tokens, options));
            case 'codespan':
                return h('code', { class: 'rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]' }, token.text);
            case 'br':
                return h('br');
            case 'link':
                return safeLink(token.href)
                    ? h('a', { href: token.href, class: 'font-medium underline underline-offset-4 hover:text-muted-foreground', ...(external(token.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }, inline(token.tokens, options))
                    : inline(token.tokens, options);
            case 'image':
                return /^https:/i.test(token.href) ? h('img', { src: token.href, alt: token.text, loading: 'lazy', class: 'my-1 max-w-full rounded-lg' }) : token.text;
            case 'checkbox':
                return h('input', { type: 'checkbox', checked: token.checked, disabled: true, class: 'me-2 align-middle' });
            case 'text':
                return 'tokens' in token && token.tokens ? inline(token.tokens, options) : withCitations(token.text, options);
            default:
                // Raw HTML and anything unknown is shown as plain text, never run.
                return 'text' in token ? String(token.text) : '';
        }
    });
}

function block(tokens: Token[], options: Options): VNodeArrayChildren {
    return tokens.map((token): VNode | VNodeArrayChildren | string | null => {
        switch (token.type) {
            case 'paragraph':
                return h('p', inline(token.tokens, options));
            case 'heading':
                return h(`h${Math.min(options.headingLevel + token.depth - 1, 6)}`, { class: token.depth < 3 ? 'text-lg font-semibold' : 'font-semibold' }, inline(token.tokens, options));
            case 'code':
                return h(XCode, { code: token.text, lang: token.lang || undefined, lineNumbers: false, class: 'my-1' });
            case 'blockquote':
                return h('blockquote', { class: 'flex flex-col gap-3 border-s-2 border-border ps-4 text-muted-foreground' }, block(token.tokens ?? [], options));
            case 'list':
                return h(
                    token.ordered ? 'ol' : 'ul',
                    { class: ['flex flex-col gap-1.5 ps-6', token.ordered ? 'list-decimal' : 'list-disc'], start: token.ordered && token.start !== 1 ? token.start : undefined },
                    (token as Tokens.List).items.map((item) => h('li', { class: item.task ? '-ms-6 list-none' : 'ps-1' }, item.loose ? block(item.tokens, options) : inline(item.tokens, options))),
                );
            case 'table': {
                const table = token as Tokens.Table;
                const align = (index: number) => (table.align[index] === 'right' ? 'text-end' : table.align[index] === 'center' ? 'text-center' : 'text-start');

                return h('div', { class: 'overflow-x-auto rounded-lg border border-border' }, [
                    h('table', { class: 'w-full text-sm tabular-nums' }, [
                        h('thead', h('tr', table.header.map((cell, index) => h('th', { class: ['bg-muted/50 px-3.5 py-2.5 font-medium', align(index)] }, inline(cell.tokens, options))))),
                        h('tbody', table.rows.map((row) => h('tr', row.map((cell, index) => h('td', { class: ['border-t border-border px-3.5 py-2.5', align(index)] }, inline(cell.tokens, options)))))),
                    ]),
                ]);
            }
            case 'hr':
                return h('hr', { class: 'border-border' });
            case 'space':
                return null;
            case 'text':
                return h('p', 'tokens' in token && token.tokens ? inline(token.tokens, options) : token.text);
            default:
                return 'text' in token ? h('p', String(token.text)) : null;
        }
    });
}

export function renderMarkdown(text: string, options: Options): VNodeArrayChildren {
    return block(lexer(text), options);
}
