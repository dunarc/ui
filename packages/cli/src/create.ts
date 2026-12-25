import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatCommand, reindent, writeIndentSettings, type Indent } from './indent';
import { buildKit, kitsDir, readKit, writeKit, type Kit, type KitPicks } from './kit';
import { packages, read, run, write } from './project';
import { readRegistryFile, registryDir } from './registry';
import { prefixOf, writePintRules } from './style';

/** What a new project can be made with. */
export const templates = {
    laravel: 'Laravel with Inertia and Vue',
    vite: 'Vue with Vite',
    nuxt: 'Nuxt',
    astro: 'Astro with Vue',
} as const;

export type Template = keyof typeof templates;

const managers = ['pnpm', 'yarn', 'bun'];

/** The package manager that started this command. */
export function packageManager(agent = process.env.npm_config_user_agent ?? ''): string {
    return managers.find((name) => agent.startsWith(`${name}/`)) ?? 'npm';
}

/** The name is also a folder, a package name and part of a command. */
export function isProjectName(name: string): boolean {
    return /^[a-z\d][a-z\d._-]*$/.test(name);
}

/** The library's own small starter, with TypeScript and Tailwind. */
export function writeTemplate(cwd: string, name: string, template: Exclude<Template, 'laravel'>, indent: Indent = 4): void {
    const folder = join(registryDir, 'templates', template);

    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((path) => statSync(join(folder, path)).isFile())) {
        // npm leaves out files called .gitignore, so it is stored without the dot.
        write(cwd, file.replace(/^gitignore$/, '.gitignore'), reindent(readRegistryFile('templates', template, file).replaceAll('{{name}}', name), indent));
    }
}

/** Makes the folder with a working project in it, and returns its path. */
export function createProject(parent: string, name: string, template: Template, execute = run, { indent = 4 }: { indent?: Indent } = {}): string {
    const cwd = emptyFolder(parent, name);

    if (template === 'laravel') {
        execute(parent, ['composer', 'create-project', 'laravel/vue-starter-kit', name, '--stability=dev', '--no-interaction'], 'Laravel could not be set up. Check that PHP and Composer are installed.');
        // The code style skill describes these rules, so Pint keeps the code in that shape.
        writePintRules(cwd, indent);
    } else {
        mkdirSync(cwd, { recursive: true });
        writeTemplate(cwd, name, template, indent);
    }

    writeIndentSettings(cwd, indent, { create: true });
    execute(cwd, [packageManager(), 'install'], 'The packages could not be installed.');

    if (template === 'laravel') {
        execute(cwd, ['php', 'vendor/bin/pint', '--parallel', '--quiet'], 'The PHP files could not be formatted.');
    }

    return cwd;
}

function emptyFolder(parent: string, name: string): string {
    const cwd = join(parent, name);

    if (existsSync(cwd) && readdirSync(cwd).length > 0) {
        throw new Error(`The folder ${name} already has files in it. Choose another name.`);
    }

    return cwd;
}

/** Reads a starter kit by name, such as saas. */
export function kitSource(name: string) {
    const folder = join(kitsDir, name);

    if (!existsSync(join(folder, 'kit.json'))) {
        throw new Error(`There is no starter kit called "${name}".`);
    }

    return readKit(folder);
}

/**
 * Makes a working Laravel app from a starter kit, with only the features that were picked, then installs it and
 * sets up its database. DunarcUI's own files are added afterwards by init and add, like any project.
 */
export function createKitProject(parent: string, name: string, kitName: string, picks: KitPicks, execute = run): { cwd: string; kit: Kit; components: string[] } {
    const cwd = emptyFolder(parent, name);
    const source = kitSource(kitName);
    const built = buildKit(source, picks, name);

    mkdirSync(cwd, { recursive: true });
    writeKit(cwd, built);
    write(cwd, '.env', read(cwd, '.env.example') ?? '');
    write(cwd, 'database/database.sqlite', '');
    writePintRules(cwd, picks.indent);
    writeIndentSettings(cwd, picks.indent, { create: true });

    execute(cwd, ['composer', 'install', '--no-interaction'], 'The PHP packages could not be installed. Check that PHP and Composer are installed.');
    execute(cwd, [packageManager(), 'install'], 'The packages could not be installed.');
    execute(cwd, ['php', 'artisan', 'key:generate', '--ansi'], 'The app key could not be made.');
    execute(cwd, ['php', 'artisan', 'migrate', '--force', '--ansi'], 'The database could not be set up.');
    // Profile photos are kept on the public disk.
    execute(cwd, ['php', 'artisan', 'storage:link', '--ansi'], 'The storage folder could not be linked.');
    // Typed routes for the pages, which the build also makes.
    execute(cwd, ['php', 'artisan', 'wayfinder:generate', '--with-form'], 'The typed routes could not be made.');

    execute(cwd, ['php', 'vendor/bin/pint', '--parallel', '--quiet'], 'The PHP files could not be formatted.');

    return { cwd, kit: source.kit, components: built.components };
}

/** Fills a new kit app with its sample data. It runs after `add`, because the kit's code uses DunarcUI's own files. */
export function loadKitDemo(cwd: string, name: string, execute = run): void {
    execute(cwd, ['php', 'artisan', `${prefixOf(name)}:demo:load`], 'The demo data could not be loaded.');
}

/** Runs the project's formatter once everything is written, so the new project passes its own checks. */
export function formatProject(cwd: string, execute = run): void {
    const format = formatCommand(packages(cwd));

    if (format) {
        execute(cwd, format, 'The files could not be formatted.');
    }
}
