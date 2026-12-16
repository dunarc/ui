import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatCommand, reindent, writeIndentSettings, type Indent } from './indent';
import { packages, run, write } from './project';
import { readRegistryFile, registryDir } from './registry';
import { writePintRules } from './style';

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
    const cwd = join(parent, name);

    if (existsSync(cwd) && readdirSync(cwd).length > 0) {
        throw new Error(`The folder ${name} already has files in it. Choose another name.`);
    }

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

/** Runs the project's formatter once everything is written, so the new project passes its own checks. */
export function formatProject(cwd: string, execute = run): void {
    const format = formatCommand(packages(cwd));

    if (format) {
        execute(cwd, format, 'The files could not be formatted.');
    }
}
