import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { NAME, SKILL } from './brand';
import { indentNames, reindent, type Indent } from './indent';
import { jsonIndent, read, write, type Config } from './project';
import { readRegistryFile } from './registry';

/** How new Laravel models are keyed. */
export type Ids = 'increments' | 'uuid';

export const idChoices: readonly Ids[] = ['increments', 'uuid'];

export const idNames: Record<Ids, string> = { increments: 'Auto-incrementing numbers (Laravel default)', uuid: 'UUIDv7' };

export const styleSkill = 'coding-style';
export const styleFile = `.agents/skills/${styleSkill}/SKILL.md`;

/** A project already on UUIDs keeps them. */
export function detectIds(cwd: string): Ids {
    const folder = join(cwd, 'app', 'Models');
    const models = existsSync(folder) ? readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.php')) : [];

    return models.some((path) => /\bHasUuids\b/.test(read(folder, path) ?? '')) ? 'uuid' : 'increments';
}

/** Turns a project name into the start of its Artisan commands. */
export function prefixOf(name: string): string {
    const prefix = name.replace(/^@[^/]+\//, '').toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '');

    return prefix || 'app';
}

/** Artisan commands start with this, such as my-app:orders:close-stale. */
export function commandPrefix(cwd: string): string {
    const { name } = JSON.parse(read(cwd, 'package.json') ?? '{}') as { name?: string };

    return prefixOf(name ?? basename(cwd));
}

function formatting(cwd: string, config: Pick<Config, 'laravel'>, installed: Record<string, string>): string {
    const lines: string[] = [];

    if (installed['vite-plus']) {
        lines.push('- After editing JavaScript, TypeScript, Vue or CSS, run `npx vp fmt` on the files you changed.');
    } else if (installed.prettier) {
        lines.push('- After editing JavaScript, TypeScript, Vue or CSS, run `npx prettier --write` on the files you changed.');
    } else {
        lines.push('- The project has no formatter for JavaScript, TypeScript and Vue, so keep to the indentation above by hand.');
    }

    if (config.laravel) {
        lines.push(
            '- After editing PHP, run `vendor/bin/pint --dirty --format agent`. `pint.json` decides the import order and alignment, so write code in that shape from the start.',
            '- PHP uses curly braces on every control structure, constructor promotion and explicit return types, with PHPDoc for array shapes.',
        );

        if (existsSync(join(cwd, 'phpstan.neon')) || existsSync(join(cwd, 'phpstan.neon.dist'))) {
            lines.push('- After PHP changes that touch types, run `vendor/bin/phpstan analyse` on the files you changed.');
        }
    }

    if (installed['vite-plus'] || installed.prettier) {
        lines.push('- The formatter skips `{{components}}`, because a reformatted component no longer updates. Edit those files by hand, in the same indentation.');
    }

    return lines.join('\n');
}

const keep = (content: string, block: string, on: boolean): string =>
    content.replace(new RegExp(`\\n?<!-- ${block} -->\\n([\\s\\S]*?)<!-- /${block} -->\\n?`, 'g'), (_, inner: string) => (on ? `\n${inner}` : '\n'));

/** The indentation section, which `indent` rewrites. */
export function indentSection(indent: Indent, config: Pick<Config, 'components'>, laravel: boolean): string {
    return [
        '## Indentation',
        '',
        `Indent with **${indentNames[indent]}** in every file you write, including the components in \`${config.components}\`. ${laravel ? 'PHP always uses 4 spaces, as PSR-12 and Pint require. ' : ''}YAML uses 2 spaces.`,
        '',
        `Never re-indent files by hand. To change the indentation of the whole project, run \`npx ${NAME} indent 4\`, \`2\` or \`tabs\`.`,
    ].join('\n');
}

/** The project's own code style, for people and agents. Written once, and then it belongs to the project. */
export function codingStyle(cwd: string, config: Pick<Config, 'laravel' | 'components'>, installed: Record<string, string>, { indent, ids }: { indent: Indent; ids: Ids }): string {
    let content = readRegistryFile('ai', 'coding-style.md');

    content = keep(content, 'laravel', config.laravel);
    content = keep(content, 'uuid', ids === 'uuid');
    content = keep(content, 'increments', ids === 'increments');
    content = withIndentSection(content, indent, config);

    return reindent(
        content
            .replace('{{format}}', formatting(cwd, config, installed))
            .replace('{{laravelDescription}}', config.laravel ? ', and Laravel controllers, Actions, Form Requests, enums, models and commands' : '')
            .replaceAll('{{components}}', config.components)
            .replaceAll('{{prefix}}', commandPrefix(cwd))
            .replaceAll('{{skill}}', SKILL)
            .replaceAll('{{cli}}', `npx ${NAME}`)
            .replace(/\n{3,}/g, '\n\n'),
        indent,
    );
}

const marked = /(<!-- dunarc:indent:start -->\n)[\s\S]*?(<!-- dunarc:indent:end -->)/;

function withIndentSection(content: string, indent: Indent, config: Pick<Config, 'laravel' | 'components'>): string {
    return content.replace(marked, (_, start: string, end: string) => `${start}${indentSection(indent, config, config.laravel)}\n${end}`);
}

/** Writes the skill unless the project has one. Returns true when it was written. */
export function writeCodingStyle(cwd: string, config: Pick<Config, 'laravel' | 'components'>, installed: Record<string, string>, choices: { indent: Indent; ids: Ids }): boolean {
    if (existsSync(join(cwd, styleFile))) {
        return false;
    }

    write(cwd, styleFile, codingStyle(cwd, config, installed, choices));

    return true;
}

/** Points the indentation section of an existing skill at a new setting. Returns true when it changed. */
export function updateCodingStyle(cwd: string, indent: Indent, config: Pick<Config, 'laravel' | 'components'>): boolean {
    const content = read(cwd, styleFile);
    const next = content === undefined ? undefined : withIndentSection(content, indent, config);

    if (next === undefined || next === content) {
        return false;
    }

    write(cwd, styleFile, next);

    return true;
}

/** The Pint rules the coding-style skill describes. A new Laravel project gets them. */
export const pintRules = {
    ordered_imports: { sort_algorithm: 'length', imports_order: ['class', 'function', 'const'] },
    binary_operator_spaces: { operators: { '=>': 'align_single_space' } },
    ordered_class_elements: true,
};

export function writePintRules(cwd: string, indent: Indent = 4): void {
    const json = JSON.parse(read(cwd, 'pint.json') ?? '{"preset": "laravel"}') as { rules?: Record<string, unknown> };

    write(cwd, 'pint.json', `${JSON.stringify({ ...json, rules: { ...json.rules, ...pintRules } }, null, jsonIndent(indent))}\n`);
}
