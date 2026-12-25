import { SITE } from '../site/links.ts';
import type { Guide, GuideBlock, GuidePart } from './types';

/** Pages that have a Markdown version: the docs, the docs of each starter kit, and every component. */
const hasMarkdown = /^\/(docs(\/[\w-]+){0,2}|starter-kits\/[\w-]+\/docs(\/[\w-]+)?|components\/[\w-]+)$/;

/** A link inside the site leads to the Markdown version of that page, so an AI tool can read on. */
const address = (href: string) => (href.startsWith('/') ? `${SITE}${href}${hasMarkdown.test(href) ? '.md' : ''}` : href);

function inline(parts: GuidePart[]): string {
    return parts
        .map(({ type, text, href }) => {
            switch (type) {
                case 'code':
                    return text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``;
                case 'strong':
                    return `**${text}**`;
                case 'link':
                    return `[${text}](${address(href!)})`;
                default:
                    return text;
            }
        })
        .join('');
}

function write(block: GuideBlock): string {
    const row = (cells: GuidePart[][]) => `| ${cells.map((cell) => inline(cell).replaceAll('|', '\\|')).join(' | ')} |`;

    switch (block.type) {
        case 'heading':
            return `${block.level === 3 ? '###' : '##'} ${block.text}`;
        case 'text':
            return inline(block.parts);
        case 'list':
            return block.items.map((item) => `- ${inline(item)}`).join('\n');
        case 'code':
            return `\`\`\`${block.lang}\n${block.code}\n\`\`\``;
        case 'table':
            return [row(block.head), `|${' --- |'.repeat(block.head.length)}`, ...block.rows.map(row)].join('\n');
    }
}

/** A page as Markdown, with the same text and code as on the site. `name` adds the command that installs a component. */
export function toMarkdown({ title, guide, name }: { title: string; guide: Guide; name?: string }): string {
    const install = name ? [`## Install\n\n\`\`\`bash\nnpx dunarc add ${name}\n\`\`\``] : [];

    return `${[`# ${title}`, inline(guide.intro), ...install, ...guide.blocks.map(write)].join('\n\n')}\n`;
}
