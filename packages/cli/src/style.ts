import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { NAME, SKILL } from './brand';
import { indentNames, reindent, type Indent } from './indent';
import { jsonIndent, read, write, type Config } from './project';
import { readRegistryFile, registryFiles } from './registry';

/** How new Laravel models are keyed. */
export type Ids = 'increments' | 'uuid';

export const idChoices: readonly Ids[] = ['increments', 'uuid'];

export const idNames: Record<Ids, string> = { increments: 'Auto-incrementing numbers (Laravel default)', uuid: 'UUIDv7' };

type StyleConfig = Pick<Config, 'laravel' | 'components'>;

/** A backend with a code style skill of its own, written beside coding-style in the projects that use it. Go and Rust join this list. */
type Backend = {
    skill: string;
    /** The files its skill covers, as the AGENTS.md note names them. */
    covers: string;
    uses: (config: StyleConfig) => boolean;
};

export const backends: Backend[] = [{ skill: 'laravel-style', covers: 'PHP', uses: (config) => config.laravel }];

/** The skill every project gets: the rules for every file, and the frontend. */
export const styleSkill = 'coding-style';

export const skillPath = (skill: string): string => `.agents/skills/${skill}/SKILL.md`;

/** The file `indent` rewrites, and the one AGENTS.md sends agents to first. */
export const styleFile = skillPath(styleSkill);

export function backendsOf(config: StyleConfig): Backend[] {
    return backends.filter((backend) => backend.uses(config));
}

/** The SKILL.md of every code style skill this project gets. */
export function styleFiles(config: StyleConfig): string[] {
    const backendFiles = backendsOf(config).map((backend) => skillPath(backend.skill));

    return [styleFile, ...backendFiles];
}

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

/** The formatter lines of coding-style. The backend skills name their own formatters. */
function frontendFormatting(installed: Record<string, string>): string {
    const lines: string[] = [];

    if (installed['vite-plus']) {
        lines.push('- After editing JavaScript, TypeScript, Vue or CSS, run `npx vp fmt` on the files you changed.');
    } else if (installed.prettier) {
        lines.push('- After editing JavaScript, TypeScript, Vue or CSS, run `npx prettier --write` on the files you changed.');
    } else {
        lines.push('- The project has no formatter for JavaScript, TypeScript and Vue, so keep to the indentation in SKILL.md by hand.');
    }

    if (installed['vite-plus'] || installed.prettier) {
        lines.push('- The formatter skips `{{components}}`, because a reformatted component no longer updates. Edit those files by hand, in the same indentation.');
    }

    return lines.join('\n');
}

function hasPhpstan(cwd: string): boolean {
    return existsSync(join(cwd, 'phpstan.neon')) || existsSync(join(cwd, 'phpstan.neon.dist'));
}

/** Keeps or drops each block between <!-- name --> and <!-- /name -->. */
const keep = (content: string, block: string, on: boolean): string =>
    content.replace(new RegExp(`\\n?<!-- ${block} -->\\n([\\s\\S]*?)<!-- /${block} -->\\n?`, 'g'), (_, inner: string) => (on ? `\n${inner}` : '\n'));

/** Where each kind of file lives. A starter kit brings it, so it is there before the skill is written. */
const mapFile = `.agents/skills/${styleSkill}/rules/map.md`;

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

type StyleChoices = { indent: Indent; ids: Ids };

type StyleContext = StyleChoices & {
    cwd: string;
    config: StyleConfig;
    installed: Record<string, string>;
};

/** Fills in one file of a skill template for this project. */
function fillTemplate(content: string, { cwd, config, installed, indent, ids }: StyleContext): string {
    const backendDescription = backendsOf(config)
        .map((backend) => ` ${backend.covers} has its own skill, ${backend.skill}.`)
        .join('');

    let filled = content;

    filled = keep(filled, 'laravel', config.laravel);
    filled = keep(filled, 'uuid', ids === 'uuid');
    filled = keep(filled, 'increments', ids === 'increments');
    filled = keep(filled, 'phpstan', hasPhpstan(cwd));
    filled = keep(filled, 'map', existsSync(join(cwd, mapFile)));
    filled = withIndentSection(filled, indent, config);

    filled = filled
        .replace('{{format}}', frontendFormatting(installed))
        .replace('{{backendDescription}}', backendDescription)
        .replaceAll('{{components}}', config.components)
        .replaceAll('{{prefix}}', commandPrefix(cwd))
        .replaceAll('{{skill}}', SKILL)
        .replaceAll('{{cli}}', `npx ${NAME}`)
        .replace(/\n{3,}/g, '\n\n');

    return reindent(filled, indent);
}

/** The project's own code style, for people and agents: coding-style, and a skill for each backend it uses. Paths are relative to the project. */
export function codingStyleFiles(cwd: string, config: StyleConfig, installed: Record<string, string>, choices: StyleChoices): Map<string, string> {
    const context: StyleContext = { cwd, config, installed, ...choices };
    const skills = [styleSkill, ...backendsOf(config).map((backend) => backend.skill)];
    const files = new Map<string, string>();

    for (const skill of skills) {
        for (const file of registryFiles('ai', 'skills', skill)) {
            const template = readRegistryFile('ai', 'skills', skill, file);

            files.set(`.agents/skills/${skill}/${file}`, fillTemplate(template, context));
        }
    }

    return files;
}

const marked = /(<!-- dunarc:indent:start -->\n)[\s\S]*?(<!-- dunarc:indent:end -->)/;

function withIndentSection(content: string, indent: Indent, config: StyleConfig): string {
    return content.replace(marked, (_, start: string, end: string) => `${start}${indentSection(indent, config, config.laravel)}\n${end}`);
}

/**
 * Writes the code style skills once, all together, when the project has no coding-style yet.
 * After that they belong to the project. Returns the SKILL.md files it wrote.
 */
export function writeCodingStyle(cwd: string, config: StyleConfig, installed: Record<string, string>, choices: StyleChoices): string[] {
    if (existsSync(join(cwd, styleFile))) {
        return [];
    }

    const files = codingStyleFiles(cwd, config, installed, choices);

    files.forEach((content, path) => write(cwd, path, content));

    return styleFiles(config);
}

/** Points the indentation section of an existing skill at a new setting. Returns true when it changed. */
export function updateCodingStyle(cwd: string, indent: Indent, config: StyleConfig): boolean {
    const content = read(cwd, styleFile);
    const next = content === undefined ? undefined : withIndentSection(content, indent, config);

    if (next === undefined || next === content) {
        return false;
    }

    write(cwd, styleFile, next);

    return true;
}

/** The Pint rules the laravel-style skill describes. A new Laravel project gets them. */
export const pintRules = {
    ordered_imports: { sort_algorithm: 'length', imports_order: ['class', 'function', 'const'] },
    binary_operator_spaces: { operators: { '=>': 'align_single_space' } },
    ordered_class_elements: true,
};

export function writePintRules(cwd: string, indent: Indent = 4): void {
    const json = JSON.parse(read(cwd, 'pint.json') ?? '{"preset": "laravel"}') as { rules?: Record<string, unknown> };

    write(cwd, 'pint.json', `${JSON.stringify({ ...json, rules: { ...json.rules, ...pintRules } }, null, jsonIndent(indent))}\n`);
}
