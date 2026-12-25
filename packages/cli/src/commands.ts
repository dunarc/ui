import { NAME, SKILL } from './brand';
import { convertIndent, detectIndent, indentNames, reindent, type Indent } from './indent';
import { difference, merge } from './merge';
import {
    composerCommand,
    detectProject,
    gitIgnored,
    hash,
    hasSection,
    importStyles,
    insideProject,
    installCommand,
    missingSettings,
    packageWarnings,
    packages,
    protectFiles,
    read,
    readConfig,
    relativeTo,
    remove,
    runInstall,
    useRouter,
    useThemeFont,
    write,
    writeConfig,
    writeSection,
    type Config,
} from './project';
import { hasRegistryFile, items, readRegistryFile, resolveItems, type RegistryItem } from './registry';
import { backendsOf, detectIds, skillPath, styleFile, styleFiles, writeCodingStyle, type Ids } from './style';
import { fontPackages, themeFile, type ThemeOptions } from './theme';

export type InitOptions = ThemeOptions & {
    loader: string;
    motion?: string;
    iconStyle?: string;
    navIndicator?: string;
    themeReveal?: string;
    /** Found from the project's settings when missing. */
    indent?: Indent;
    /** How new Laravel models are keyed. Found from the models when missing. */
    ids?: Ids;
    install: boolean;
    force?: boolean;
    version: string;
};
export type InitResult = {
    config: Config;
    /** Formatter and linter settings that now skip the components. */
    protectedIn: string[];
    /** The code style skills init wrote, because the project had none yet. */
    writtenStyles: string[];
    warnings: string[];
};

/** Finds a library file as it was in an older version. */
export type Original = (source: string, version: string) => string | undefined;

/** The one skill every AI tool uses. */
const skillFile = `.agents/skills/${SKILL}/SKILL.md`;

/** Files that some AI tools read in place of AGENTS.md. Those a project already has get the same note. */
const otherNotes = ['CLAUDE.md', '.claude/CLAUDE.md', 'GEMINI.md', '.github/copilot-instructions.md'];

type SyncOptions = {
    version: string;
    /** Decides whether the library's copy replaces a file you edited. */
    replace: (path: string) => boolean | Promise<boolean>;
    /** Also looks at files you edited when the library has nothing new for them. */
    reset?: boolean;
    original?: Original;
};

export type Changes = {
    written: string[];
    /** Files with both your edits and the library's changes. */
    merged: string[];
    /** Files you edited that still miss changes from the library. */
    kept: string[];
    /** Files the library no longer has. */
    removed: string[];
};

export type AddOptions = Omit<SyncOptions, 'reset'> & { install: boolean };
export type AddResult = Changes & { added: string[]; warnings: string[] };

/** Points the library's own import path and folder at the project's, in the project's indentation. */
export function localise(content: string, config: Pick<Config, 'css' | 'components' | 'importPath' | 'indent'>): string {
    return reindent(
        content
            .replaceAll('@/components/x', config.importPath)
            .replaceAll('{{components}}', config.components)
            .replaceAll('{{theme}}', relativeTo(config.css, 'theme.css'))
            .replaceAll('{{cli}}', `npx ${NAME}`)
            .replaceAll('{{skill}}', SKILL),
        config.indent,
    );
}

/** The note in AGENTS.md, which also points at the code style skills the project has. */
function agentsNote(cwd: string, config: Config): string {
    const ui = localise(readRegistryFile('ai', 'AGENTS.md'), config).trimEnd();

    return [ui, ...styleLines(cwd, config)].join('\n');
}

/** One line for coding-style, then one for each backend skill, such as laravel-style for PHP. */
function styleLines(cwd: string, config: Config): string[] {
    if (read(cwd, styleFile) === undefined) {
        return [];
    }

    const backendLines = backendsOf(config)
        .filter((backend) => read(cwd, skillPath(backend.skill)) !== undefined)
        .map((backend) => `Read \`${skillPath(backend.skill)}\` too before writing or reviewing ${backend.covers}.`);

    return [`Write code in this project's style. Read \`${styleFile}\` before writing or reviewing any code.`, ...backendLines];
}

/** The npm and Composer commands that bring in what these items need and the project does not have. */
export function commandsFor(cwd: string, config: Config, selected: RegistryItem[], extra: Record<string, string> = {}): string[][] {
    const dependencies = Object.assign({}, ...selected.map((item) => item.dependencies), extra) as Record<string, string>;
    const composer = Object.assign({}, ...selected.map((item) => (config.laravel ? item.laravel?.composer : {}))) as Record<string, string>;

    return [installCommand(cwd, dependencies), composerCommand(cwd, composer)].filter((command) => command !== undefined);
}

function install(cwd: string, config: Config, selected: RegistryItem[], extra: Record<string, string> = {}): void {
    commandsFor(cwd, config, selected, extra).forEach((command) => runInstall(cwd, command));
}

/** The names dunarc.config.json tracks files under. Core includes the tokens and the AI guidelines. */
export function fileKeys(config: Config, item: RegistryItem): string[] {
    return [
        ...item.files,
        ...(config.laravel ? (item.laravel?.files ?? []) : []).map((file) => `laravel/${file}`),
        ...(item.name === 'core' ? ['css/base.css', 'ai/agents'] : []),
    ];
}

export function sourceOf(cwd: string, key: string): string {
    if (key.startsWith('ai/')) {
        return 'ai/SKILL.md';
    }

    if (/^(css|laravel)\//.test(key)) {
        return key;
    }

    const forInertia = `x/${key.replace(/\.ts$/, '.inertia.ts')}`;

    // A file such as useXForm.inertia.ts takes the place of useXForm.ts in Inertia projects.
    return key.endsWith('.ts') && packages(cwd)['@inertiajs/vue3'] && hasRegistryFile(forInertia) ? forInertia : `x/${key}`;
}

/** Tells formatters and linters to leave the library's files alone. */
function protect(cwd: string, config: Config): string[] {
    const php = config.laravel ? [...new Set(items.flatMap((item) => item.laravel?.files ?? []))].sort() : [];

    return protectFiles(cwd, config, ['css/base.css', 'ai/agents'].map((key) => pathOf(config, key)), php);
}

export function pathOf(config: Config, key: string): string {
    const [folder, ...rest] = key.split('/');

    switch (folder) {
        case 'ai':
            // Older versions also wrote ai/claude and ai/cursor, which an update removes.
            return `.${rest[0]}/skills/${SKILL}/SKILL.md`;
        case 'css':
            return relativeTo(config.css, rest.join('/'));
        case 'laravel':
            return rest.join('/');
        default:
            return `${config.components}/${key}`;
    }
}

async function syncItem(cwd: string, config: Config, item: RegistryItem, { version, replace, reset = false, original }: SyncOptions): Promise<Changes> {
    const tracked = { ...config.installed[item.name] };
    const changes: Changes = { written: [], merged: [], kept: [], removed: [] };
    const keys = fileKeys(config, item);

    for (const key of keys) {
        const path = pathOf(config, key);
        const library = localise(readRegistryFile(sourceOf(cwd, key)), config);
        const mine = read(cwd, path);
        const [known, since] = tracked[key]?.split('@') ?? [];
        const hasNews = known !== hash(library);

        // A skill you deleted stays deleted.
        if (mine === undefined && known && key.startsWith('ai/') && !reset) {
            continue;
        }

        if (mine !== undefined && hash(mine) !== hash(library)) {
            const edited = hash(mine) !== known;

            if (edited && !hasNews && !reset) {
                continue;
            }

            if (edited && !(await replace(path))) {
                const source = !reset && since ? original?.(sourceOf(cwd, key), since) : undefined;
                const before = source === undefined ? undefined : localise(source, config);
                const merged = before !== undefined && hash(before) === known ? merge(mine, before, library) : undefined;

                if (merged === undefined) {
                    changes.kept.push(path);
                    continue;
                }

                write(cwd, path, merged);
                changes.merged.push(path);
            } else {
                write(cwd, path, library);
                changes.written.push(path);
            }
        } else if (mine === undefined) {
            write(cwd, path, library);
            changes.written.push(path);
        }

        if (hasNews) {
            tracked[key] = `${hash(library)}@${version}`;
        }
    }

    for (const key of Object.keys(tracked).filter((name) => !keys.includes(name))) {
        const path = pathOf(config, key);
        const mine = read(cwd, path);

        if (mine !== undefined && tracked[key]!.startsWith(hash(mine))) {
            remove(cwd, path);
            changes.removed.push(path);
        }

        delete tracked[key];
    }

    config.installed[item.name] = tracked;

    return changes;
}

function openProject(cwd: string, names: string[] = []): Config {
    const config = readConfig(cwd);

    if (!config) {
        throw new Error('This project is not set up yet. Run init first.');
    }

    if (!insideProject(cwd, config.components)) {
        throw new Error('The components folder must be inside this project.');
    }

    const unknown = names.find((name) => !config.installed[name]);

    if (unknown) {
        throw new Error(`"${unknown}" is not in this project. Run: npx ${NAME} add ${unknown}`);
    }

    return config;
}

async function sync(cwd: string, config: Config, selected: RegistryItem[], options: AddOptions, optionsFor: (item: RegistryItem) => SyncOptions): Promise<AddResult> {
    const dependencies = Object.assign({}, ...selected.map((item) => item.dependencies)) as Record<string, string>;
    const result: AddResult = { added: [], written: [], merged: [], kept: [], removed: [], warnings: packageWarnings(cwd, dependencies) };

    for (const item of selected) {
        if (!config.installed[item.name]) {
            result.added.push(item.name);
        }

        const changes = await syncItem(cwd, config, item, optionsFor(item));

        (Object.keys(changes) as (keyof Changes)[]).forEach((kind) => result[kind].push(...changes[kind]));
    }

    config.version = options.version;
    writeConfig(cwd, config);

    if (options.install) {
        install(cwd, config, selected);
    }

    return result;
}

export async function init(cwd: string, options: InitOptions): Promise<InitResult> {
    const existing = readConfig(cwd);

    if (existing && !options.force) {
        throw new Error(
            `This project is already set up. Edit ${relativeTo(existing.css, 'theme.css')}, or run init --force to generate a new theme.`,
        );
    }

    const project = detectProject(cwd);
    // Files already here keep their indentation. The indent command changes it.
    const indent = existing ? (existing.indent ?? 4) : (options.indent ?? detectIndent(cwd) ?? 4);
    const config: Config = { version: options.version, ...project, installed: existing?.installed ?? {}, indent };
    const warnings: string[] = [];

    if (options.indent !== undefined && options.indent !== indent) {
        warnings.push(`This project's components use ${indentNames[indent]}. To change that, run: npx ${NAME} indent ${options.indent}`);
    }

    if (/^\s*--primary:/m.test(read(cwd, config.css) ?? '')) {
        warnings.push(
            `${config.css} also sets colours such as --primary. ${relativeTo(config.css, 'theme.css')} now takes priority, so change your brand there.`,
        );
    }

    warnings.push(...missingSettings(cwd, config));

    if (options.primaryText !== 'auto' && !options.primary && options.preset === 'neutral') {
        warnings.push('The text colour on the brand colour was left out, because there is no brand colour. Add --primary too.');
    }

    write(cwd, relativeTo(config.css, 'theme.css'), reindent(themeFile(options), indent));
    write(cwd, `${config.components}/config.ts`, useRouter(cwd, localise(readRegistryFile('x', 'config.ts'), config).replace("variant: 'dots'", `variant: '${options.loader}'`).replace("motion: 'subtle'", `motion: '${options.motion ?? 'subtle'}'`).replace("style: 'line'", `style: '${options.iconStyle ?? 'line'}'`).replace("indicator: 'line'", `indicator: '${options.navIndicator ?? 'line'}'`).replace("reveal: 'circle'", `reveal: '${options.themeReveal ?? 'circle'}'`)));
    importStyles(cwd, config.css);
    useThemeFont(cwd, config.css, indent);

    const [core] = resolveItems(['core']);
    await syncItem(cwd, config, core!, { version: options.version, reset: true, replace: () => options.force === true });

    const writtenStyles = writeCodingStyle(cwd, config, packages(cwd), { indent, ids: options.ids ?? (config.laravel ? detectIds(cwd) : 'increments') });
    const agents = agentsNote(cwd, config);
    writeSection(cwd, 'AGENTS.md', agents);

    // A file that imports AGENTS.md already has the note.
    otherNotes.filter((path) => !(read(cwd, path) ?? '@AGENTS.md').includes('@AGENTS.md')).forEach((path) => writeSection(cwd, path, agents));

    const protectedIn = protect(cwd, config);
    const ignored = gitIgnored(cwd, ['AGENTS.md', skillFile, ...styleFiles(config)]);

    if (ignored.length > 0) {
        warnings.push(`Git ignores these AI guidelines, so they stay on this computer: ${ignored.join(', ')}. Edit .gitignore to share them.`);
    }

    writeConfig(cwd, config);

    if (options.install) {
        install(cwd, config, [core!], Object.fromEntries(fontPackages(options).map((font) => [font, '^5.0.0'])));
    }

    return { config, protectedIn, writtenStyles, warnings };
}

/** Adds components. What they need is brought up to date too, without touching your edits to it. */
export async function add(cwd: string, names: string[], options: AddOptions): Promise<AddResult> {
    const config = openProject(cwd);

    return sync(cwd, config, resolveItems(['core', ...names]), options, (item) =>
        names.includes(item.name) ? { ...options, reset: true } : { ...options, replace: () => false },
    );
}

/** Updates the named components and what they need, or everything. */
export async function update(cwd: string, names: string[], options: AddOptions): Promise<AddResult & Pick<InitResult, 'protectedIn'> & { forgotten: string[] }> {
    const config = openProject(cwd, names);

    // A component whose files are all gone was deleted on purpose.
    const forgotten = Object.keys(config.installed).filter((name) => Object.keys(config.installed[name]!).every((key) => read(cwd, pathOf(config, key)) === undefined));

    forgotten.forEach((name) => delete config.installed[name]);

    const selected = (names.length > 0 ? names : Object.keys(config.installed)).filter((name) => config.installed[name] && items.some((item) => item.name === name));
    const result = await sync(cwd, config, resolveItems(['core', ...selected]), options, () => options);
    const agents = agentsNote(cwd, config);

    ['AGENTS.md', ...otherNotes].filter((path) => hasSection(cwd, path)).forEach((path) => writeSection(cwd, path, agents));

    return { ...result, forgotten, protectedIn: protect(cwd, config) };
}

export type Difference = { path: string; /** True when `text` is only what the library changed, without your edits. */ libraryOnly: boolean; text: string };

/** What the library has that your edited files do not. */
export function diff(cwd: string, names: string[], original?: Original): Difference[] {
    const config = openProject(cwd, names);
    const found: Difference[] = [];

    for (const item of items.filter(({ name }) => config.installed[name] && (names.length === 0 || names.includes(name)))) {
        for (const key of fileKeys(config, item)) {
            const path = pathOf(config, key);
            const library = localise(readRegistryFile(sourceOf(cwd, key)), config);
            const mine = read(cwd, path);
            const [known, since] = config.installed[item.name]![key]?.split('@') ?? [];

            if (mine === undefined || [known, hash(mine)].includes(hash(library)) || hash(mine) === known) {
                continue;
            }

            const source = since ? original?.(sourceOf(cwd, key), since) : undefined;
            const before = source === undefined ? undefined : localise(source, config);
            const libraryOnly = before !== undefined && hash(before) === known;

            found.push({ path, libraryOnly, text: difference(libraryOnly ? before : mine, library) });
        }
    }

    return found;
}

export type Edit = {
    name: string;
    path: string;
    /** From the version you started with to your file. Missing when you deleted it. */
    yours?: string;
    /** What the library has changed since you started with it. */
    theirs?: string;
    /** True when your starting version could not be fetched, so \`yours\` compares with the current library. */
    againstCurrent: boolean;
};

/** What you changed in the files the library wrote. */
export function edits(cwd: string, names: string[], original?: Original): Edit[] {
    const config = openProject(cwd, names);
    const found: Edit[] = [];

    for (const item of items.filter(({ name }) => config.installed[name] && (names.length === 0 || names.includes(name)))) {
        for (const key of fileKeys(config, item)) {
            const path = pathOf(config, key);
            const library = localise(readRegistryFile(sourceOf(cwd, key)), config);
            const mine = read(cwd, path);
            const [known, since] = config.installed[item.name]![key]?.split('@') ?? [];

            if (mine === undefined) {
                // A skill you deleted stays deleted, so it is not worth reporting.
                if (known && !key.startsWith('ai/')) {
                    found.push({ name: item.name, path, againstCurrent: false });
                }

                continue;
            }

            if ([known, hash(library)].includes(hash(mine))) {
                continue;
            }

            const hasNews = known !== hash(library);
            const source = hasNews && since ? original?.(sourceOf(cwd, key), since) : undefined;
            const published = source === undefined ? undefined : localise(source, config);
            const before = !hasNews ? library : published !== undefined && hash(published) === known ? published : undefined;

            found.push({
                name: item.name,
                path,
                yours: difference(before ?? library, mine),
                theirs: hasNews && before !== undefined ? difference(before, library) : undefined,
                againstCurrent: before === undefined,
            });
        }
    }

    return found;
}

/** Records that you put the library's changes into your edited files yourself. */
export function markMerged(cwd: string, names: string[], version: string): void {
    const config = openProject(cwd, names);

    for (const item of items.filter(({ name }) => names.includes(name))) {
        const tracked = config.installed[item.name]!;

        for (const key of fileKeys(config, item)) {
            const mine = read(cwd, pathOf(config, key));

            if (mine !== undefined && hash(mine) !== tracked[key]?.split('@')[0]) {
                tracked[key] = `${hash(localise(readRegistryFile(sourceOf(cwd, key)), config))}@${version}`;
            }
        }
    }

    writeConfig(cwd, config);
}

export type IndentResult = {
    /** The library's files, now in the new indentation. */
    converted: string[];
    /** Edited files whose starting version could not be fetched. Their next update asks before replacing them. */
    unknown: string[];
};

/**
 * Moves the library's files to another indentation, and keeps track of which ones you edited. An
 * edited file's starting version is fetched, so its next update can still merge.
 */
export function changeIndent(cwd: string, indent: Indent, original?: Original): IndentResult {
    const config = openProject(cwd);
    const from = config.indent ?? 4;
    const next = { ...config, indent };
    const result: IndentResult = { converted: [], unknown: [] };

    for (const [name, tracked] of Object.entries(config.installed)) {
        for (const [key, entry] of Object.entries(tracked)) {
            const path = pathOf(config, key);
            const mine = read(cwd, path);
            const [known, since] = entry.split('@');

            // PHP keeps 4 spaces.
            if (mine === undefined || mine.startsWith('<?php')) {
                continue;
            }

            const converted = convertIndent(mine, from, indent);

            if (converted !== mine) {
                write(cwd, path, converted);
                result.converted.push(path);
            }

            if (hash(mine) === known) {
                tracked[key] = `${hash(converted)}@${since}`;
                continue;
            }

            const source = since ? original?.(sourceOf(cwd, key), since) : undefined;

            if (source !== undefined && hash(localise(source, config)) === known) {
                tracked[key] = `${hash(localise(source, next))}@${since}`;
            } else {
                result.unknown.push(path);
            }
        }

        config.installed[name] = tracked;
    }

    // The settings init wrote, which belong to the project.
    for (const path of [`${config.components}/config.ts`, relativeTo(config.css, 'theme.css')]) {
        const mine = read(cwd, path);
        const converted = mine === undefined ? undefined : convertIndent(mine, from, indent);

        if (converted !== undefined && converted !== mine) {
            write(cwd, path, converted);
            result.converted.push(path);
        }
    }

    writeConfig(cwd, { ...config, indent });

    return result;
}
