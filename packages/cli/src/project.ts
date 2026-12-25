import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { CONFIG_FILE, NAME } from './brand';
import type { Indent } from './indent';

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
    /** The indentation of the library's files in this project. 4 spaces when missing. */
    indent?: Indent;
};

type PackageJson = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };

export function read(cwd: string, path: string): string | undefined {
    const file = join(cwd, path);

    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
}

export function write(cwd: string, path: string, content: string | Uint8Array): void {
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

/** What JSON.stringify takes for an indentation. */
export const jsonIndent = (indent: Indent = 4): string | number => (indent === 'tabs' ? '\t' : indent);

export function writeConfig(cwd: string, config: Config): void {
    write(cwd, CONFIG_FILE, `${JSON.stringify(config, null, jsonIndent(config.indent))}\n`);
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

    if (!installed.vue && !installed.nuxt) {
        throw new Error('This project does not use Vue. Install Vue 3 first.');
    }

    if (/^\D*[123]\./.test(installed.tailwindcss ?? '')) {
        throw new Error('This project uses an older Tailwind. Upgrade to Tailwind 4 first.');
    }

    const laravel = existsSync(join(cwd, 'artisan'));
    // Where the code and the styles are. Nuxt 4 uses "app", and older Nuxt projects "src" or the main folder.
    const places = laravel ? [['resources/js', 'resources/css']] : installed.nuxt ? [['app', 'app'], ['src', 'src'], ['.', 'assets']] : [['src', 'src']];
    const place = places.map(([source, styles]) => ({ source: source!, css: findTailwindCss(cwd, styles!) })).find(({ css }) => css);

    if (!place?.css) {
        throw new Error(`No stylesheet in ${places[0]![1]} imports Tailwind. Set up Tailwind 4 and add @import 'tailwindcss'; first.`);
    }

    const { source, css } = place;

    // Older Laravel apps use "Components". Matching its case avoids a second folder on Linux.
    const folders = existsSync(join(cwd, source)) ? readdirSync(join(cwd, source)) : [];
    const folder = folders.includes('Components') ? 'Components' : 'components';

    return { laravel, css, components: `${source}/${folder}/x`.replace('./', ''), importPath: `@/${folder}/x` };
}

/** Settings the components need that only you can add. Laravel and Nuxt define "@" themselves. */
export function missingSettings(cwd: string, { laravel, importPath }: Pick<Config, 'laravel' | 'importPath'>): string[] {
    const installed = packages(cwd);
    const has = (name: string, types: string[], text: RegExp): boolean => types.some((type) => text.test(read(cwd, `${name}.${type}`) ?? ''));
    const scripts = ['ts', 'js', 'mts', 'mjs'];

    if (laravel) {
        return [];
    }

    if (installed.nuxt) {
        const folder = importPath.replace('@', '~');

        return has('nuxt.config', scripts, /components\/x\b/i)
            ? []
            : [`Nuxt would find some components twice. Add this to nuxt.config.ts:\ncomponents: [{ path: '${folder}', pathPrefix: false, extensions: ['.vue'] }, '${folder.replace(/\/x$/, '')}'],`];
    }

    if (installed.astro) {
        return has('tsconfig', ['json'], /"@\/\*"/) ? [] : ['Components import from "@/". Add "paths": { "@/*": ["./src/*"] } to the compilerOptions in tsconfig.json.'];
    }

    return has('vite.config', scripts, /['"]@['"]/) ? [] : ['Components import from "@/". Point "@" at ./src in your Vite and TypeScript config.'];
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
    // Not from "#components", which loads every component before these settings are ready.
    const [line, name] = installed.nuxt
        ? ["import NuxtLink from '#app/components/nuxt-link';", 'NuxtLink']
        : installed['@inertiajs/vue3']
            ? ["import { Link } from '@inertiajs/vue3';", 'Link']
            : installed['vue-router']
                ? ["import { RouterLink } from 'vue-router';", 'RouterLink']
                : [];

    return name ? `${line}\n${config.replace("linkComponent: 'a'", `linkComponent: ${name}`)}` : config;
}

/** Starter kits hard-code their own font in @theme, and the last @theme wins. */
export function useThemeFont(cwd: string, css: string, indent: Indent = 4): void {
    const content = read(cwd, css) ?? '';
    const override = `@theme inline {\n${indent === 'tabs' ? '\t' : ' '.repeat(indent)}--font-sans: var(--font-family);\n}\n`;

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
export function protectFiles(cwd: string, config: Config, others: string[], php: string[] = []): string[] {
    const installed = packages(cwd);
    const changed: string[] = [];
    const pint = read(cwd, 'pint.json');

    if (pint !== undefined && php.length > 0) {
        const json = JSON.parse(pint) as { notPath?: string[] };
        const missing = php.filter((path) => !json.notPath?.includes(path));

        if (missing.length > 0) {
            write(cwd, 'pint.json', `${JSON.stringify({ ...json, notPath: [...(json.notPath ?? []), ...missing] }, null, /^([ \t]+)"/m.exec(pint)?.[1] ?? 4)}\n`);
            changed.push('pint.json');
        }
    }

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

const managers = { 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun', 'package-lock.json': 'npm' } as const;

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

type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun';

function lockedBy(folder: string): Manager | undefined {
    const lockfile = (Object.keys(managers) as (keyof typeof managers)[]).find((file) => existsSync(join(folder, file)));

    return lockfile && managers[lockfile];
}

/** The folder that holds the other packages of a monorepo. */
function isWorkspaceRoot(folder: string): boolean {
    return existsSync(join(folder, 'pnpm-workspace.yaml')) || Boolean((JSON.parse(read(folder, 'package.json') ?? '{}') as { workspaces?: unknown }).workspaces);
}

/** An app in a monorepo has its lock file at the workspace's root. */
export function manager(cwd: string): Manager {
    const own = lockedBy(cwd);

    if (own) {
        return own;
    }

    for (let folder = dirname(cwd); folder !== dirname(folder); folder = dirname(folder)) {
        if (isWorkspaceRoot(folder)) {
            return lockedBy(folder) ?? (existsSync(join(folder, 'pnpm-workspace.yaml')) ? 'pnpm' : 'npm');
        }

        // Nothing above the repository is part of the project.
        if (existsSync(join(folder, '.git'))) {
            break;
        }
    }

    return 'npm';
}

export function installCommand(cwd: string, dependencies: Record<string, string>): string[] | undefined {
    const present = packages(cwd);
    const missing = Object.entries(dependencies).filter(([name, wanted]) => !present[name] || tooOld(present[name], wanted));

    if (missing.length === 0) {
        return undefined;
    }

    const tool = manager(cwd);

    return [tool, tool === 'npm' ? 'install' : 'add', ...missing.map(([name, range]) => `${name}@${range}`)];
}

export function composerCommand(cwd: string, dependencies: Record<string, string>): string[] | undefined {
    const { require = {} } = JSON.parse(read(cwd, 'composer.json') ?? '{}') as { require?: Record<string, string> };
    const missing = Object.entries(dependencies).filter(([name]) => !require[name]);

    return missing.length > 0 ? ['composer', 'require', ...missing.map(([name, range]) => `${name}:${range}`)] : undefined;
}

export function run(cwd: string, [command, ...args]: string[], problem: string): void {
    const windows = process.platform === 'win32';
    const result = spawnSync(command!, windows ? args.map((arg) => `"${arg}"`) : args, { cwd, stdio: 'inherit', shell: windows });

    if (result.status !== 0) {
        throw new Error(`${problem} This command failed: ${[command, ...args].join(' ')}`);
    }
}

export function runInstall(cwd: string, command: string[]): void {
    run(cwd, command, 'The packages could not be installed. Run it yourself.');
}

export function relativeTo(css: string, name: string): string {
    return join(dirname(css), 'x', name).replaceAll('\\', '/');
}

export function insideProject(cwd: string, path: string): boolean {
    return !relative(cwd, join(cwd, path)).startsWith('..');
}
