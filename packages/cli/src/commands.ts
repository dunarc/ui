import { NAME, SKILL } from './brand';
import {
    composerCommand,
    detectProject,
    gitIgnored,
    hash,
    hasAlias,
    importStyles,
    insideProject,
    installCommand,
    read,
    readConfig,
    relativeTo,
    runInstall,
    useRouter,
    useThemeFont,
    write,
    writeConfig,
    writeSection,
    type Config,
} from './project';
import { readRegistryFile, resolveItems, type RegistryItem } from './registry';
import { fontPackage, themeFile, type ThemeOptions } from './theme';

export type InitOptions = ThemeOptions & { loader: string; install: boolean; force?: boolean; version: string };
export type InitResult = { config: Config; warnings: string[] };

export type AddOptions = {
    install: boolean;
    version: string;
    /** Decides whether to replace a file that differs from the library's copy. */
    replace: (path: string) => boolean | Promise<boolean>;
};
export type AddResult = { added: string[]; written: string[]; kept: string[] };

/** Points the library's own import path and folder at the project's. */
function localise(content: string, config: Config): string {
    return content
        .replaceAll('@/components/x', config.importPath)
        .replaceAll('{{components}}', config.components)
        .replaceAll('{{theme}}', relativeTo(config.css, 'theme.css'))
        .replaceAll('{{cli}}', `npx ${NAME}`)
        .replaceAll('{{skill}}', SKILL);
}

function install(cwd: string, dependencies: Record<string, string>, enabled: boolean): void {
    const command = enabled ? installCommand(cwd, dependencies) : undefined;

    if (command) {
        runInstall(cwd, command);
    }
}

async function copyItem(
    cwd: string,
    config: Config,
    item: RegistryItem,
    replace: AddOptions['replace'],
): Promise<Pick<AddResult, 'written' | 'kept'>> {
    const hashes = { ...config.installed[item.name] };
    const written: string[] = [];
    const kept: string[] = [];

    // Keys in dunarc.json, with where each file comes from and goes to.
    const files = [
        ...item.files.map((file) => ({ key: file, source: `x/${file}`, path: `${config.components}/${file}` })),
        ...(config.laravel ? (item.laravel?.files ?? []) : []).map((file) => ({
            key: `laravel/${file}`,
            source: `laravel/${file}`,
            path: file,
        })),
    ];

    for (const { key, source, path } of files) {
        const content = localise(readRegistryFile(source), config);
        const current = read(cwd, path);

        if (current !== undefined && current !== content && !(await replace(path))) {
            kept.push(path);
            continue;
        }

        if (current !== content) {
            write(cwd, path, content);
            written.push(path);
        }

        hashes[key] = hash(content);
    }

    config.installed[item.name] = hashes;

    return { written, kept };
}

export async function init(cwd: string, options: InitOptions): Promise<InitResult> {
    const existing = readConfig(cwd);

    if (existing && !options.force) {
        throw new Error(
            `This project is already set up. Edit ${relativeTo(existing.css, 'theme.css')}, or run init --force to generate a new theme.`,
        );
    }

    const project = detectProject(cwd);
    const config: Config = { version: options.version, ...project, installed: existing?.installed ?? {} };
    const warnings: string[] = [];

    if (/^\s*--primary:/m.test(read(cwd, config.css) ?? '')) {
        warnings.push(
            `${config.css} also sets colours such as --primary. ${relativeTo(config.css, 'theme.css')} now takes priority, so change your brand there.`,
        );
    }

    if (!config.laravel && !hasAlias(cwd)) {
        warnings.push('Components import from "@/". Point "@" at ./src in your Vite and TypeScript config.');
    }

    write(cwd, relativeTo(config.css, 'base.css'), readRegistryFile('css', 'base.css'));
    write(cwd, relativeTo(config.css, 'theme.css'), themeFile(options));
    write(cwd, `${config.components}/config.ts`, useRouter(cwd, readRegistryFile('x', 'config.ts').replace("loader: 'dots'", `loader: '${options.loader}'`)));
    importStyles(cwd, config.css);
    useThemeFont(cwd, config.css);

    const [core] = resolveItems(['core']);
    await copyItem(cwd, config, core!, () => options.force === true);

    const skill = localise(readRegistryFile('ai', 'SKILL.md'), config);
    write(cwd, `.claude/skills/${SKILL}/SKILL.md`, skill);
    write(cwd, `.cursor/skills/${SKILL}/SKILL.md`, skill);

    const agents = localise(readRegistryFile('ai', 'AGENTS.md'), config);
    writeSection(cwd, 'AGENTS.md', agents);

    if (read(cwd, 'CLAUDE.md') !== undefined) {
        writeSection(cwd, 'CLAUDE.md', agents);
    }

    const ignored = gitIgnored(cwd, ['AGENTS.md', `.claude/skills/${SKILL}/SKILL.md`, `.cursor/skills/${SKILL}/SKILL.md`]);

    if (ignored.length > 0) {
        warnings.push(`Git ignores these AI guidelines, so they stay on this computer: ${ignored.join(', ')}. Edit .gitignore to share them.`);
    }

    writeConfig(cwd, config);

    const font = fontPackage(options.font);
    install(cwd, { ...core!.dependencies, ...(font ? { [font]: '^5.0.0' } : {}) }, options.install);

    return { config, warnings };
}

export async function add(cwd: string, names: string[], options: AddOptions): Promise<AddResult> {
    const config = readConfig(cwd);

    if (!config) {
        throw new Error('This project is not set up yet. Run init first.');
    }

    if (!insideProject(cwd, config.components)) {
        throw new Error('The components folder must be inside this project.');
    }

    const result: AddResult = { added: [], written: [], kept: [] };
    const dependencies: Record<string, string> = {};
    const composer: Record<string, string> = {};

    for (const item of resolveItems(['core', ...names])) {
        Object.assign(dependencies, item.dependencies);
        Object.assign(composer, config.laravel ? item.laravel?.composer : {});

        // Something another component needs is left exactly as the project has it.
        if (config.installed[item.name] && !names.includes(item.name)) {
            continue;
        }

        const { written, kept } = await copyItem(cwd, config, item, options.replace);

        result.added.push(item.name);
        result.written.push(...written);
        result.kept.push(...kept);
    }

    config.version = options.version;
    writeConfig(cwd, config);
    install(cwd, dependencies, options.install);

    const composerInstall = options.install ? composerCommand(cwd, composer) : undefined;

    if (composerInstall) {
        runInstall(cwd, composerInstall);
    }

    return result;
}
