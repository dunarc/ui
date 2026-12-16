import { read, write } from './project';

/** Spaces per level, or a tab. The library's own files use 4 spaces. */
export type Indent = 4 | 2 | 'tabs';

export const indents: readonly Indent[] = [4, 2, 'tabs'];

export const indentNames: Record<string, string> = { 4: '4 spaces', 2: '2 spaces', tabs: 'tabs' };

export function parseIndent(value: string): Indent | undefined {
    const name = value.trim().toLowerCase();

    return name === '4' ? 4 : name === '2' ? 2 : ['tab', 'tabs'].includes(name) ? 'tabs' : undefined;
}

const unit = (indent: Indent): string => (indent === 'tabs' ? '\t' : ' '.repeat(indent));

/** PHP keeps 4 spaces in every project: PSR-12 asks for them, and Pint cannot change it. */
const isPhp = (content: string): boolean => content.startsWith('<?php');

function convertLead(lead: string, from: Indent, to: Indent): string {
    if (from === 'tabs') {
        const levels = /^\t*/.exec(lead)![0].length;

        return unit(to).repeat(levels) + ' '.repeat(lead.length - levels);
    }

    const width = lead.replaceAll('\t', ' '.repeat(from)).length;
    const levels = Math.floor(width / from);

    return unit(to).repeat(levels) + ' '.repeat(width - levels * from);
}

/**
 * Moves every line from one indentation to another. A level is 4 spaces, 2 spaces or a tab, and
 * spaces after the levels stay, such as the one before * in a doc comment. PHP files and PHP
 * examples in guides keep 4 spaces. A test keeps the library's files in this shape, with no
 * multi-line strings whose leading spaces matter.
 */
export function convertIndent(content: string, from: Indent, to: Indent): string {
    if (from === to || isPhp(content)) {
        return content;
    }

    let php = false;

    return content
        .split('\n')
        .map((line) => {
            const fence = /^\s*```(\w*)/.exec(line);

            if (fence) {
                php = !php && fence[1] === 'php';

                return line;
            }

            return php ? line : line.replace(/^[ \t]+(?=\S)/, (lead) => convertLead(lead, from, to));
        })
        .join('\n');
}

/** The library's files, in the project's indentation. */
export const reindent = (content: string, indent: Indent = 4): string => convertIndent(content, 4, indent);

/** Reads .editorconfig, then the formatter's settings. 4 spaces when nothing says otherwise. */
export function detectIndent(cwd: string): Indent | undefined {
    const editorconfig = read(cwd, '.editorconfig');
    // Only the section for every file counts, not one for YAML or Markdown.
    const every = editorconfig && /^\[\*\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(editorconfig)?.[1];

    if (every) {
        if (/^\s*indent_style\s*=\s*tab\b/m.test(every)) {
            return 'tabs';
        }

        const size = /^\s*indent_size\s*=\s*(\d+)/m.exec(every)?.[1];

        if (size === '2' || size === '4') {
            return Number(size) as Indent;
        }
    }

    const formatter = prettierSettings(cwd) ?? viteFormatter(cwd);

    if (formatter?.useTabs) {
        return 'tabs';
    }

    return formatter?.tabWidth === 2 || formatter?.tabWidth === 4 ? formatter.tabWidth : undefined;
}

type FormatSettings = { tabWidth?: number; useTabs?: boolean };

const prettierFiles = ['.prettierrc', '.prettierrc.json'];

function prettierSettings(cwd: string): FormatSettings | undefined {
    for (const path of prettierFiles) {
        try {
            const content = read(cwd, path);

            if (content) {
                return JSON.parse(content) as FormatSettings;
            }
        } catch {
            // A YAML .prettierrc is read by Prettier, not here.
        }
    }

    const json = JSON.parse(read(cwd, 'package.json') ?? '{}') as { prettier?: FormatSettings | string };

    return typeof json.prettier === 'object' ? json.prettier : undefined;
}

const viteConfigs = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs'];

/** Vite+ keeps its formatter settings in a "fmt" block of vite.config. */
function viteFormatter(cwd: string): FormatSettings | undefined {
    for (const path of viteConfigs) {
        const block = /\bfmt:\s*\{([^}]*)/.exec(read(cwd, path) ?? '')?.[1];

        if (block !== undefined) {
            const width = /\btabWidth:\s*(\d+)/.exec(block)?.[1];

            return { tabWidth: width ? Number(width) : undefined, useTabs: /\buseTabs:\s*true/.test(block) };
        }
    }

    return undefined;
}

const editorconfigLines = (indent: Indent): string[] => (indent === 'tabs' ? ['indent_style = tab', 'indent_size = 4'] : ['indent_style = space', `indent_size = ${indent}`]);

const phpSection = '[*.php]\nindent_style = space\nindent_size = 4\n';

export function editorconfig(indent: Indent, php = false): string {
    return [
        'root = true',
        '',
        '[*]',
        'charset = utf-8',
        'end_of_line = lf',
        ...editorconfigLines(indent),
        'insert_final_newline = true',
        'trim_trailing_whitespace = true',
        '',
        '[*.md]',
        'trim_trailing_whitespace = false',
        '',
        '[*.{yml,yaml}]',
        'indent_style = space',
        'indent_size = 2',
        '',
        ...(php ? [phpSection] : []),
    ].join('\n');
}

/**
 * Sets the indentation in .editorconfig and the formatter's settings, the files that exist.
 * Returns the files it changed, and settings it could not change itself.
 */
export function writeIndentSettings(cwd: string, indent: Indent, { create = false } = {}): { changed: string[]; manual: string[] } {
    const changed: string[] = [];
    const manual: string[] = [];
    const update = (path: string, next: string, content?: string) => {
        if (next !== content) {
            write(cwd, path, next);

            if (!changed.includes(path)) {
                changed.push(path);
            }
        }
    };

    const config = read(cwd, '.editorconfig');
    const php = read(cwd, 'composer.json') !== undefined;

    if (config === undefined) {
        if (create) {
            update('.editorconfig', editorconfig(indent, php));
        }
    } else if (/^\[\*\]\s*$/m.test(config)) {
        update('.editorconfig', config.replace(/^(\[\*\]\s*\n)([\s\S]*?)(?=^\[|(?![\s\S]))/m, (_, head: string, body: string) => {
            const rest = body.replace(/^\s*indent_(style|size)\s*=.*\n?/gm, '');
            const lines = rest.trimEnd() ? `${rest.trimEnd()}\n` : '';

            // Laravel's own .editorconfig ends this section with a blank line.
            return `${head}${lines}${editorconfigLines(indent).join('\n')}\n${/\n\s*\n$/.test(body) ? '\n' : ''}`;
        }), config);
        // PHP stays at 4 spaces whatever the rest uses.
        const now = read(cwd, '.editorconfig')!;

        if (indent !== 4 && php && !/^\[\*\.php\]/m.test(now)) {
            update('.editorconfig', `${now.trimEnd()}\n\n${phpSection}`, now);
        }
    } else {
        manual.push('.editorconfig');
    }

    const widths = { tabWidth: indent === 'tabs' ? 4 : indent, useTabs: indent === 'tabs' };

    for (const path of prettierFiles) {
        const content = read(cwd, path);

        if (content === undefined) {
            continue;
        }

        try {
            const json = JSON.parse(content) as Record<string, unknown>;
            const spaces = /^([ \t]+)"/m.exec(content)?.[1] ?? 4;

            update(path, `${JSON.stringify({ ...json, ...widths }, null, spaces)}\n`, content);
        } catch {
            manual.push(path);
        }
    }

    for (const path of viteConfigs) {
        const content = read(cwd, path);

        if (!content || !/\bfmt:\s*\{/.test(content)) {
            continue;
        }

        let next = content.replace(/(\bfmt:\s*\{[^}]*?)\n([ \t]*)useTabs:\s*\w+,/, '$1');

        next = /\bfmt:\s*\{[^}]*\btabWidth:/.test(next)
            ? next.replace(/(\bfmt:\s*\{[^}]*?\btabWidth:\s*)\d+/, `$1${widths.tabWidth}`)
            : next.replace(/(\bfmt:\s*\{\n([ \t]*))/, `$1tabWidth: ${widths.tabWidth},\n$2`);

        if (widths.useTabs) {
            next = next.replace(/(\bfmt:\s*\{[^}]*?\n([ \t]*)tabWidth:\s*\d+,)/, '$1\n$2useTabs: true,');
        }

        update(path, next, content);
    }

    return { changed, manual };
}

/** The command that formats the project's own files, when it has a formatter. */
export function formatCommand(installed: Record<string, string>): string[] | undefined {
    if (installed['vite-plus']) {
        return ['npx', 'vp', 'fmt'];
    }

    if (installed.prettier) {
        return ['npx', 'prettier', '--write', '.'];
    }

    return undefined;
}
