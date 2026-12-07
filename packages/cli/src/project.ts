import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { CONFIG_FILE, NAME } from './brand';

export type Config = {
    /** Library version that last wrote to this project. */
    version: string;
    laravel: boolean;
    /** The Tailwind entry stylesheet. */
    css: string;
    /** Where components are copied. */
    components: string;
    /** How the project imports that folder. */
    importPath: string;
    /** Each file as <hash>@<version it came from>, so updates can tell which ones you edited. */
    installed: Record<string, Record<string, string>>;
};

type PackageJson = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };

export function read(cwd: string, path: string): string | undefined {
    const file = join(cwd, path);

    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
}

export function write(cwd: string, path: string, content: string): void {
    const file = join(cwd, path);

    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
}

export function remove(cwd: string, path: string): void {
    rmSync(join(cwd, path), { force: true });
}

/** Ignores line endings, which Git changes on Windows. */
export function hash(content: string): string {
    return createHash('sha256').update(content.replaceAll('\r\n', '\n')).digest('hex').slice(0, 16);
}

export function readConfig(cwd: string): Config | undefined {
    const content = read(cwd, CONFIG_FILE);

    return content === undefined ? undefined : (JSON.parse(content) as Config);
}

export function writeConfig(cwd: string, config: Config): void {
    write(cwd, CONFIG_FILE, `${JSON.stringify(config, null, 4)}\n`);
}

export function packages(cwd: string): Record<string, string> {
    const content = read(cwd, 'package.json');

    if (content === undefined) {
        throw new Error('No package.json here. Run this from the root of your project.');
    }

    const json = JSON.parse(content) as PackageJson;

    return { ...json.devDependencies, ...json.dependencies };
}

function findTailwindCss(cwd: string, folder: string): string | undefined {
    if (!existsSync(join(cwd, folder))) {
        return undefined;
    }

    return readdirSync(join(cwd, folder), { recursive: true, encoding: 'utf8' })
        .filter((path) => path.endsWith('.css'))
        .map((path) => join(folder, path).replaceAll('\\', '/'))
        .sort()
        .find((path) => tailwindImport.test(read(cwd, path) ?? ''));
}

export const tailwindImport = /^@import\s+(?:url\()?['"]tailwindcss['"][^;]*;/m;

export function detectProject(cwd: string): Pick<Config, 'laravel' | 'css' | 'components' | 'importPath'> {
    const installed = packages(cwd);

    if (!installed.vue) {
        throw new Error('This project does not use Vue. Install Vue 3 first.');
    }

    if (/^\D*[123]\./.test(installed.tailwindcss ?? '')) {
        throw new Error('This project uses an older Tailwind. Upgrade to Tailwind 4 first.');
    }

    const laravel = existsSync(join(cwd, 'artisan'));
    const source = laravel ? 'resources/js' : 'src';
    const css = findTailwindCss(cwd, laravel ? 'resources/css' : 'src');

    if (!css) {
        throw new Error(
            `No stylesheet in ${laravel ? 'resources/css' : 'src'} imports Tailwind. Set up Tailwind 4 and add @import 'tailwindcss'; first.`,
        );
    }

    // Older Laravel apps use "Components". Matching its case avoids a second folder on Linux.
    const folders = existsSync(join(cwd, source)) ? readdirSync(join(cwd, source)) : [];
    const folder = folders.includes('Components') ? 'Components' : 'components';

    return { laravel, css, components: `${source}/${folder}/x`, importPath: `@/${folder}/x` };
}

/** Laravel's Vite plugin provides "@" itself. Other projects have to define it. */
export function hasAlias(cwd: string): boolean {
    return ['vite.config.ts', 'vite.config.js', 'vite.config.mts', 'vite.config.mjs'].some((file) =>
        /['"]@['"]/.test(read(cwd, file) ?? ''),
    );
}

export function importStyles(cwd: string, css: string): void {
    const content = read(cwd, css) ?? '';
    const missing = ['base', 'theme'].map((name) => `@import './x/${name}.css';`).filter((line) => !content.includes(line));

    if (missing.length > 0) {
        write(cwd, css, content.replace(tailwindImport, (line) => [line, ...missing].join('\n')));
    }
}

/** Makes XLink use the router the project already has. */
export function useRouter(cwd: string, config: string): string {
    const installed = packages(cwd);
    const [from, name] = installed['@inertiajs/vue3'] ? ['@inertiajs/vue3', 'Link'] : installed['vue-router'] ? ['vue-router', 'RouterLink'] : [];

    return name ? `import { ${name} } from '${from}';\n${config.replace("link: 'a' as", `link: ${name} as`)}` : config;
}

/** Adds settings that newer components need to config.ts. Yours stay as they are. Returns the new names. */
export function addSettings(cwd: string, path: string, library: string): string[] {
    const content = read(cwd, path) ?? '';
    const end = content.lastIndexOf('\n}');
    const missing = [...library.matchAll(/(?: {4}\/\*\*.*\n)* {4}(\w+):.*\n/g)].filter(([, name]) => !new RegExp(`^\\s*${name}\\s*:`, 'm').test(content));

    if (end === -1 || missing.length === 0) {
        return [];
    }

    const added = missing.map(([text]) => text).join('');
    const imports = (library.match(/^import .*;$/gm) ?? []).filter((line) => !content.includes(line) && new RegExp(`\\b${line.match(/\{ (\w+) \}/)?.[1]}\\b`).test(added));

    write(cwd, path, `${[...imports, ...(imports.length > 0 && !content.startsWith('import') ? [''] : []), ''].join('\n')}${content.slice(0, end + 1)}${added}${content.slice(end + 1)}`);

    return missing.map(([, name]) => name!);
}

/** Starter kits hard-code their own font in @theme, and the last @theme wins. */
export function useThemeFont(cwd: string, css: string): void {
    const content = read(cwd, css) ?? '';
    const override = '@theme inline {\n    --font-sans: var(--font-family);\n}\n';

    if (/^\s*--font-sans:/m.test(content) && !content.includes(override)) {
        write(cwd, css, `${content.trimEnd()}\n\n/* Use the font from x/theme.css. */\n${override}`);
    }
}

export function gitIgnored(cwd: string, paths: string[]): string[] {
    const result = spawnSync('git', ['check-ignore', ...paths], { cwd, encoding: 'utf8' });

    return result.status === 0 ? result.stdout.trim().split('\n') : [];
}

const [start, end] = [`<!-- ${NAME}:start -->`, `<!-- ${NAME}:end -->`];

export function hasSection(cwd: string, path: string): boolean {
    return read(cwd, path)?.includes(start) ?? false;
}

/**
 * Keeps the project's formatter and linter away from the library's files. A reformatted file looks
 * edited, which would stop it from updating. Returns the files it changed.
 */
export function protectFiles(cwd: string, config: Config, others: string[]): string[] {
    const installed = packages(cwd);
    const changed: string[] = [];

    if (['prettier', 'oxfmt', 'vite-plus'].some((name) => installed[name])) {
        const content = read(cwd, '.prettierignore') ?? '';
        const missing = [`${config.components}/`, ...others].filter((path) => !content.split(/\r?\n/).includes(path));

        if (missing.length > 0) {
            write(cwd, '.prettierignore', `${content && `${content.trimEnd()}\n`}${missing.join('\n')}\n`);
            changed.push('.prettierignore');
        }
    }

    // Laravel's starter kits already skip components/ui, so this goes beside it.
    const folder = config.components.replace(/\/x$/, '');
    const ui = `(['"])${folder}/ui/\\*+`;
    const ownLine = new RegExp(`^([ \\t]*)${ui}\\2(,?)$`, 'gm');
    const inline = new RegExp(`${ui}\\1`, 'g');

    for (const path of ['vite', 'eslint'].flatMap((name) => ['ts', 'js', 'mjs'].map((type) => `${name}.config.${type}`))) {
        const content = read(cwd, path);

        if (!content || content.includes(`${config.components}/**`)) {
            continue;
        }

        const added = `${config.components}/**`;
        const next = ownLine.test(content)
            ? content.replace(ownLine, (line, indent, quote, comma) => `${line}${comma ? '' : ','}\n${indent}${quote}${added}${quote}${comma}`)
            : content.replace(inline, (rule, quote) => `${rule}, ${quote}${added}${quote}`);

        if (next !== content) {
            write(cwd, path, next);
            changed.push(path);
        }
    }

    return changed;
}

/** Adds or refreshes the marked section, leaving the rest of the file alone. */
export function writeSection(cwd: string, path: string, body: string): void {
    const section = `${start}\n${body.trim()}\n${end}`;
    const content = read(cwd, path) ?? '';
    const from = content.indexOf(start);
    const to = content.indexOf(end);

    if (from !== -1 && to > from) {
        write(cwd, path, content.slice(0, from) + section + content.slice(to + end.length));

        return;
    }

    write(cwd, path, content.trim() ? `${content.trimEnd()}\n\n${section}\n` : `${section}\n`);
}

const managers = { 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun' } as const;

/** The first version in a range such as ^2.12.0. Undefined for others, such as latest. */
function lowest(range: string): [number, number, number] | undefined {
    const match = /^[\^~>=v\s]*(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(range);

    return match ? [Number(match[1]), Number(match[2] ?? 0), Number(match[3] ?? 0)] : undefined;
}

/** True when the project accepts an older release of the same major version than the components need. */
function tooOld(present: string, wanted: string): boolean {
    const [have, need] = [lowest(present), lowest(wanted)];

    return Boolean(have && need && have[0] === need[0] && (have[1] - need[1] || have[2] - need[2]) < 0);
}

/** Says which packages are raised, and which are at another major version. Changing those could break the rest of the project, so they stay. */
export function packageWarnings(cwd: string, dependencies: Record<string, string>): string[] {
    const present = packages(cwd);

    return Object.entries(dependencies).flatMap(([name, wanted]) => {
        const current = present[name];

        if (!current || !lowest(current)) {
            return [];
        }

        if (tooOld(current, wanted)) {
            return [`The components need ${name} ${wanted}. This project had ${current}.`];
        }

        return lowest(current)![0] === lowest(wanted)?.[0] ? [] : [`The components are made for ${name} ${wanted}, and this project has ${current}.`];
    });
}

export function installCommand(cwd: string, dependencies: Record<string, string>): string[] | undefined {
    const present = packages(cwd);
    const missing = Object.entries(dependencies).filter(([name, wanted]) => !present[name] || tooOld(present[name], wanted));

    if (missing.length === 0) {
        return undefined;
    }

    const lockfile = (Object.keys(managers) as (keyof typeof managers)[]).find((file) => existsSync(join(cwd, file)));
    const manager = lockfile ? managers[lockfile] : 'npm';

    return [manager, manager === 'npm' ? 'install' : 'add', ...missing.map(([name, range]) => `${name}@${range}`)];
}

export function composerCommand(cwd: string, dependencies: Record<string, string>): string[] | undefined {
    const { require = {} } = JSON.parse(read(cwd, 'composer.json') ?? '{}') as { require?: Record<string, string> };
    const missing = Object.entries(dependencies).filter(([name]) => !require[name]);

    return missing.length > 0 ? ['composer', 'require', ...missing.map(([name, range]) => `${name}:${range}`)] : undefined;
}

export function runInstall(cwd: string, [command, ...args]: string[]): void {
    const windows = process.platform === 'win32';
    const result = spawnSync(command!, windows ? args.map((arg) => `"${arg}"`) : args, { cwd, stdio: 'inherit', shell: windows });

    if (result.status !== 0) {
        throw new Error(`Package install failed. Run it yourself: ${[command, ...args].join(' ')}`);
    }
}

export function relativeTo(css: string, name: string): string {
    return join(dirname(css), 'x', name).replaceAll('\\', '/');
}

export function insideProject(cwd: string, path: string): boolean {
    return !relative(cwd, join(cwd, path)).startsWith('..');
}
