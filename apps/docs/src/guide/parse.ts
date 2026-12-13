import { lexer, type Token, type Tokens } from 'marked';
import type { Guide, GuideBlock, GuidePart } from './types';

type Options = {
    /** Adds the "Use" and "Props" headings that component guides do not have. */
    component?: boolean;
    /** Pages for names such as XDialog and useXToast. */
    links?: Record<string, string>;
};

const tableTitles: Record<string, string> = { Prop: 'Props', Option: 'Options', Method: 'Methods', Component: 'Components' };

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '');

const heading = (text: string): GuideBlock => ({ type: 'heading', text, id: slug(text) });

function withLinks(text: string, links: Record<string, string>): GuidePart[] {
    return text
        .split(/\b(X[A-Z]\w+|useX\w+)\b/)
        .filter(Boolean)
        .map((part) => (Object.hasOwn(links, part) ? { type: 'link', text: part, href: links[part]! } : { type: 'text', text: part }));
}

function inline(tokens: Token[] = [], links: Record<string, string>): GuidePart[] {
    return tokens.flatMap((token): GuidePart[] => {
        switch (token.type) {
            case 'codespan':
                return [{ type: 'code', text: token.text }];
            case 'strong':
                return [{ type: 'strong', text: token.text }];
            case 'link':
                return [{ type: 'link', text: token.text, href: token.href }];
            case 'text':
            case 'escape':
                return withLinks(token.text, links);
            default:
                throw new Error(`Guides cannot use ${token.type}: ${token.raw}`);
        }
    });
}

/** "What it is. Do this first, then:" leads into code, so its last sentence belongs with the code. */
function splitIntro(text: string): [string, string] {
    const end = text.endsWith(':') ? text.lastIndexOf('. ') + 1 : 0;

    return end > 0 ? [text.slice(0, end), text.slice(end + 1)] : [text, ''];
}

export function parseGuide(markdown: string, { component = false, links = {} }: Options = {}): Guide {
    const [title, first, ...rest] = lexer(markdown).filter((token) => token.type !== 'space') as [Tokens.Heading, Tokens.Paragraph, ...Token[]];
    const others = Object.fromEntries(Object.entries(links).filter(([name]) => !title.text.split(', ').includes(name)));
    const paragraph = (text: string) => inline((lexer(text)[0] as Tokens.Paragraph | undefined)?.tokens, others);
    const [intro, lead] = splitIntro(first.text);
    const blocks: GuideBlock[] = [...(component ? [heading('Use')] : []), ...(lead ? [{ type: 'text' as const, parts: paragraph(lead) }] : [])];

    for (const token of rest) {
        switch (token.type) {
            case 'heading':
                blocks.push((token as Tokens.Heading).depth > 2 ? { type: 'heading', text: token.text, id: slug(token.text), level: 3 } : heading(token.text));
                break;
            case 'paragraph':
                blocks.push({ type: 'text', parts: inline(token.tokens, others) });
                break;
            case 'list':
                blocks.push({ type: 'list', items: (token as Tokens.List).items.map((item) => inline(item.tokens.flatMap((part) => ('tokens' in part && part.tokens) || []), others)) });
                break;
            case 'code':
                blocks.push({ type: 'code', code: token.text, lang: token.lang ?? '' });
                break;
            case 'table': {
                const { header, rows } = token as Tokens.Table;
                const name = tableTitles[header[0]!.text];

                if (component && name && blocks.at(-1)?.type !== 'heading' && !blocks.some((block) => block.type === 'heading' && block.text === name)) {
                    blocks.push(heading(name));
                }

                blocks.push({ type: 'table', head: header.map((cell) => inline(cell.tokens, others)), rows: rows.map((row) => row.map((cell) => inline(cell.tokens, others))) });
                break;
            }
            default:
                throw new Error(`Guides cannot use ${token.type}: ${token.raw}`);
        }
    }

    const parts = paragraph(intro);

    return { title: title.text, intro: parts, description: parts.map((part) => part.text).join(''), blocks };
}
