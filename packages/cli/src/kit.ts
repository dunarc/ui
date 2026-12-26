import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reindent, type Indent } from './indent';
import { jsonIndent, write } from './project';
import { prefixOf, type Ids } from './style';

/** What one feature, or one option of a choice, brings with it. */
export type KitPart = {
    label: string;
    description?: string;
    /** Features this one cannot work without. Picking it picks them too. */
    requires?: string[];
    /** Files of the kit that belong only to this part. Globs, relative to the kit. */
    files?: string[];
    /** A folder of the kit, mirroring the app's paths, that is copied over the app when the part is picked. */
    overlay?: string;
    /** Files that take another file's place when the part is picked, as { from: to }. A layout becomes AuthLayout.vue this way. */
    moves?: Record<string, string>;
    composer?: Record<string, string>;
    composerDev?: Record<string, string>;
    npm?: Record<string, string>;
    npmDev?: Record<string, string>;
    /** Keys for .env.example, with their example values. */
    env?: Record<string, string>;
    /** Names of the routes this part adds, which CI looks for. */
    routes?: string[];
    /** Library components this part uses. */
    components?: string[];
    /** What this part brings only when another feature is in the app too, such as the admin's payments with billing. */
    with?: Record<string, { files?: string[]; routes?: string[] }>;
};

/** A question with one answer, such as the billing provider. With a feature, it only counts when that feature is on. */
export type KitChoice = {
    label: string;
    feature?: string;
    default: string;
    options: Record<string, KitPart>;
};

export type Kit = {
    name: string;
    title: string;
    /** The laravel/laravel version the kit was made from. */
    laravel: string;
    /** The look the kit was drawn with, used where create gets no theme flags. */
    theme?: Record<string, string | number>;
    /** Library components every app made from the kit uses. */
    components: string[];
    /** Globs that are never copied. A glob starting with ! copies a file back. */
    exclude: string[];
    /** Files that change when the app uses UUIDs for keys. A glob starting with ! leaves a file as it is. */
    uuid: string[];
    features: Record<string, KitPart>;
    choices: Record<string, KitChoice>;
};

/** What was picked for one new app. */
export type KitPicks = {
    features: string[];
    choices: Record<string, string>;
    ids: Ids;
    indent: Indent;
};

/** The kit as read from disk: its manifest, its files, and the files of each overlay. */
export type KitSource = {
    kit: Kit;
    files: Map<string, Buffer>;
    overlays: Map<string, Map<string, Buffer>>;
};

export type BuiltKit = {
    files: Map<string, Buffer | string>;
    components: string[];
};

const bundled = fileURLToPath(new URL('./kits', import.meta.url));

/** Bundled beside the built CLI, or at the repo root when running from source. */
export const kitsDir = existsSync(bundled) ? bundled : fileURLToPath(new URL('../../../kits', import.meta.url));

export const kitNames = (): string[] => (existsSync(kitsDir) ? readdirSync(kitsDir).filter((name) => existsSync(join(kitsDir, name, 'kit.json'))) : []);

const patterns = new Map<string, RegExp>();

/** Turns a glob into a pattern: ** matches any folders, * and ? stay inside one. */
export function globPattern(glob: string): RegExp {
    const known = patterns.get(glob);

    if (known) {
        return known;
    }

    let pattern = '';

    for (let index = 0; index < glob.length; index++) {
        const char = glob[index]!;

        if (char === '*' && glob[index + 1] === '*') {
            const slash = glob[index + 2] === '/';

            pattern += slash ? '(?:.*/)?' : '.*';
            index += slash ? 2 : 1;
        } else if (char === '*') {
            pattern += '[^/]*';
        } else if (char === '?') {
            pattern += '[^/]';
        } else {
            pattern += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
        }
    }

    const compiled = new RegExp(`^${pattern}$`);

    patterns.set(glob, compiled);

    return compiled;
}

/** A path matches when the glob names it or one of its folders: "vendor" covers everything inside vendor. */
function matchesGlob(path: string, glob: string): boolean {
    const pattern = globPattern(glob.replace(/\/\*\*$/, ''));
    const parts = path.split('/');

    return globPattern(glob).test(path) || parts.some((_, index) => pattern.test(parts.slice(0, index + 1).join('/')));
}

/** The last glob that matches decides, and globs starting with ! copy a file back. */
export function excluded(path: string, globs: string[]): boolean {
    let out = false;

    for (const glob of globs) {
        if (glob.startsWith('!')) {
            out = out && !matchesGlob(path, glob.slice(1));
        } else {
            out = out || matchesGlob(path, glob);
        }
    }

    return out;
}

/** npm leaves files called .gitignore and .npmrc out of a package, so scripts/copy-registry.mjs stores them without the dot. */
const originalName = (path: string): string => path.replace(/(^|\/)(gitignore|npmrc)$/, '$1.$2');

/** Every file in a folder, skipping excluded folders without opening them. */
export function listFiles(folder: string, exclude: string[] = []): string[] {
    const found: string[] = [];
    const visit = (relative: string) => {
        for (const entry of readdirSync(join(folder, relative), { withFileTypes: true })) {
            const path = relative ? `${relative}/${entry.name}` : entry.name;

            if (entry.isDirectory()) {
                // An excluded folder, such as vendor, is never opened: ! brings back files only.
                if (!excluded(path, exclude)) {
                    visit(path);
                }
            } else if (!excluded(originalName(path), exclude)) {
                found.push(path);
            }
        }
    };

    visit('');

    return found.sort();
}

/** Reads a kit: kit.json, every file it copies, and its overlays. */
export function readKit(folder: string): KitSource {
    const kit = JSON.parse(readFileSync(join(folder, 'kit.json'), 'utf8')) as Kit;
    const overlayFolders = Object.values(kit.choices).flatMap((choice) => Object.values(choice.options)).concat(Object.values(kit.features)).flatMap((part) => (part.overlay ? [part.overlay] : []));
    const exclude = ['kit.json', ...overlayFolders.map((overlay) => `${overlay}/**`), ...kit.exclude];
    const read = (base: string, paths: string[]) => new Map(paths.map((path) => [originalName(path), readFileSync(join(base, path))]));

    return {
        kit,
        files: read(folder, listFiles(folder, exclude)),
        overlays: new Map(overlayFolders.map((overlay) => [overlay, read(join(folder, overlay), listFiles(join(folder, overlay), kit.exclude))])),
    };
}

type Part = { name: string; part: KitPart; on: boolean };

/** The features picked, and the ones they cannot work without. */
function withRequired(kit: Kit, features: string[]): string[] {
    const all = new Set<string>();
    const add = (name: string): void => {
        if (!all.has(name)) {
            all.add(name);
            kit.features[name]?.requires?.forEach(add);
        }
    };

    features.forEach(add);

    return [...all];
}

/** Every feature and every option, and whether it is in this app. */
export function kitParts(kit: Kit, given: KitPicks): Part[] {
    const picks = { ...given, features: withRequired(kit, given.features) };
    const features = Object.entries(kit.features).map(([name, part]) => ({ name, part, on: picks.features.includes(name) }));
    const options = Object.entries(kit.choices).flatMap(([choice, { feature, options }]) =>
        Object.entries(options).map(([option, part]) => ({ name: `${choice}:${option}`, part, on: picks.choices[choice] === option && (!feature || picks.features.includes(feature)) })),
    );

    return [...features, ...options];
}

/** Reads --with. `none` is an app without extras, which skips the question. */
export function featureList(value: string): string[] {
    const names = value.split(',').map((name) => name.trim()).filter(Boolean);

    return names.length === 1 && names[0] === 'none' ? [] : names;
}

/** Fills in defaults and refuses features, choices and options the kit does not have. */
export function completePicks(kit: Kit, picks: Partial<KitPicks>): KitPicks {
    const features = withRequired(kit, picks.features ?? []);
    const unknown = features.find((name) => !kit.features[name]);

    if (unknown) {
        throw new Error(`The ${kit.name} kit has no feature called "${unknown}". Use ${Object.keys(kit.features).join(', ')}.`);
    }

    const choices: Record<string, string> = {};

    for (const [name, choice] of Object.entries(kit.choices)) {
        const value = picks.choices?.[name] ?? choice.default;

        if (!choice.options[value]) {
            throw new Error(`"${value}" is not a choice for ${choice.label.toLowerCase()}. Use ${Object.keys(choice.options).join(', ')}.`);
        }

        choices[name] = value;
    }

    const extra = Object.keys(picks.choices ?? {}).find((name) => !kit.choices[name]);

    if (extra) {
        throw new Error(`The ${kit.name} kit has no choice called "${extra}".`);
    }

    return { features, choices, ids: picks.ids ?? 'increments', indent: picks.indent ?? 4 };
}

/** The names a marker may test: every feature, and choice:option for every option. */
export function conditionNames(kit: Kit): Set<string> {
    return new Set([...Object.keys(kit.features), ...Object.entries(kit.choices).flatMap(([choice, { options }]) => Object.keys(options).map((option) => `${choice}:${option}`))]);
}

/** A marker on a line of its own, in the comment style of any of the kit's files. */
const markerLine = /^\s*(?:\/\/|#|<!--|\{\{--|\/\*)\s*@(kit|else|end)\b\s*(.*?)\s*(?:-->|--\}\}|\*\/)?\s*$/;
/** A line only some apps get, kept as a comment in the kit because it would clash with the kit's own. */
const waitingLine = /^(\s*)\/\/ \+(?: (.*))?$/;
const condition = /^!?[a-z][a-z\d-]*(?::[a-z][a-z\d-]*)?$/;
const opens = /[{[(]\s*$/;
const closes = /^\s*(?:[}\])]|<\/)/;

/**
 * Keeps or drops the code between `@kit <condition>` and `@end`, with an optional `@else`, and removes the
 * marker lines. A block that is dropped never leaves two blank lines, or a blank line just inside a bracket.
 * A line that starts with `// + ` inside a block is a comment in the kit and code in the app.
 */
export function applyMarkers(content: string, isOn: (name: string) => boolean, known: Set<string>, file = 'file'): string {
    const stack: { line: number; parent: boolean; value: boolean; otherwise: boolean }[] = [];
    const out: string[] = [];
    const lines = content.split('\n');
    let on = true;
    let cut = false;

    lines.forEach((line, index) => {
        const where = `${file}:${index + 1}`;
        const marker = markerLine.exec(line);

        if (marker) {
            const [, kind, argument] = marker;

            if (kind === 'kit') {
                if (!condition.test(argument!)) {
                    throw new Error(`${where}: write the marker as @kit <feature> or @kit <choice>:<option>, with ! for "not".`);
                }

                const name = argument!.replace(/^!/, '');

                if (!known.has(name)) {
                    throw new Error(`${where}: the kit has no feature or choice called "${name}".`);
                }

                const value = argument!.startsWith('!') ? !isOn(name) : isOn(name);

                stack.push({ line: index + 1, parent: on, value, otherwise: false });
                on = on && value;
            } else {
                const frame = stack.at(-1);

                if (argument) {
                    throw new Error(`${where}: @${kind} takes nothing after it.`);
                }

                if (!frame) {
                    throw new Error(`${where}: @${kind} has no @kit before it.`);
                }

                if (kind === 'else') {
                    if (frame.otherwise) {
                        throw new Error(`${where}: a block has only one @else.`);
                    }

                    frame.otherwise = true;
                    on = frame.parent && !frame.value;
                } else {
                    stack.pop();
                    on = frame.parent;
                }
            }

            cut = true;

            return;
        }

        if (/@kit\b/.test(line)) {
            throw new Error(`${where}: a @kit marker goes on a line of its own.`);
        }

        if (!on) {
            cut = true;

            return;
        }

        const waiting = waitingLine.exec(line);

        if (waiting && stack.length === 0) {
            throw new Error(`${where}: a "// + " line goes inside a @kit block.`);
        }

        const blank = line.trim() === '';
        const last = out.at(-1);

        if (cut && blank && (last === undefined || last.trim() === '' || opens.test(last))) {
            return;
        }

        if (cut && closes.test(line) && last !== undefined && last.trim() === '') {
            out.pop();
        }

        out.push(waiting ? (waiting[2] ? `${waiting[1]}${waiting[2]}` : '') : line);
        cut = cut && blank;
    });

    if (stack.length > 0) {
        throw new Error(`${file}:${stack.at(-1)!.line}: this @kit block has no @end.`);
    }

    return out.join('\n');
}

/** Markers that are still in a file, such as one the generator missed. */
export function leftoverMarkers(content: string): number[] {
    return content.split('\n').flatMap((line, index) => (/@kit\b/.test(line) || /^\s*(?:\/\/|#|<!--|\{\{--|\/\*)\s*@(?:else|end)\b/.test(line) ? [index + 1] : []));
}

const platform = (name: string): boolean => name === 'php' || /^(?:ext|lib)-/.test(name);

/** Composer's own order with sort-packages: PHP and extensions first. */
function sortComposer(packages: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(packages).sort(([a], [b]) => (platform(a) === platform(b) ? a.localeCompare(b) : platform(a) ? -1 : 1)));
}

const sortNames = (packages: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(packages).sort(([a], [b]) => a.localeCompare(b)));

/** Adds the packages of the parts that are in, and removes those of the parts that are not. */
function withPackages(json: Record<string, unknown>, parts: Part[], fields: [string, keyof KitPart][], sort: (packages: Record<string, string>) => Record<string, string>): Record<string, unknown> {
    const next = { ...json };

    for (const { part, on } of parts.filter(({ on }) => !on).concat(parts.filter(({ on }) => on))) {
        for (const [field, key] of fields) {
            const packages = (part[key] ?? {}) as Record<string, string>;
            const current = { ...((next[field] ?? {}) as Record<string, string>) };

            for (const [name, version] of Object.entries(packages)) {
                if (on) {
                    current[name] = version;
                } else {
                    // A package can be named by a part that is out, and by one that is in.
                    fields.forEach(([other]) => delete (next[other] as Record<string, string> | undefined)?.[name]);
                    delete current[name];
                }
            }

            if (Object.keys(current).length > 0 || next[field]) {
                next[field] = sort(current);
            }
        }
    }

    return next;
}

export function composerJson(content: string, parts: Part[]): string {
    const json = withPackages(JSON.parse(content) as Record<string, unknown>, parts, [['require', 'composer'], ['require-dev', 'composerDev']], sortComposer);

    // Composer writes this file with 4 spaces whatever the project uses.
    return `${JSON.stringify(json, null, 4)}\n`;
}

export function packageJson(content: string, parts: Part[], name: string | undefined, indent: Indent): string {
    const json = withPackages(JSON.parse(content) as Record<string, unknown>, parts, [['dependencies', 'npm'], ['devDependencies', 'npmDev']], sortNames);

    return `${JSON.stringify(name ? { name, ...json } : json, null, jsonIndent(indent))}\n`;
}

/** Removes the keys of parts that are out, and adds missing keys of parts that are in, each part in its own group. */
export function envExample(content: string, parts: Part[]): string {
    const drop = new Set(parts.filter(({ on }) => !on).flatMap(({ part }) => Object.keys(part.env ?? {})));
    let next = content
        .split('\n')
        .filter((line) => !drop.has(line.split('=')[0]!.trim()))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');

    for (const { part } of parts.filter(({ on }) => on)) {
        const missing = Object.entries(part.env ?? {}).filter(([key]) => !new RegExp(`^${key}=`, 'm').test(next));

        if (missing.length > 0) {
            next = `${next.trimEnd()}\n\n${missing.map(([key, value]) => `${key}=${value}`).join('\n')}\n`;
        }
    }

    return next;
}

const uuidImport = 'use Illuminate\\Database\\Eloquent\\Concerns\\HasUuids;';

/** Gives a model the HasUuids trait. */
function modelWithUuids(content: string): string {
    if (/\bHasUuids\b/.test(content) || !/^(?:final |abstract )?class \w+/m.test(content)) {
        return content;
    }

    const lines = content.split('\n');
    const classLine = lines.findIndex((line) => /^(?:final |abstract )?class \w+/.test(line));
    const imports = lines.slice(0, classLine).map((line, index) => (/^use [^;]+;$/.test(line) ? index : -1)).filter((index) => index >= 0);
    const at = imports.length > 0 ? imports.at(-1)! + 1 : lines.findIndex((line) => /^namespace [^;]+;$/.test(line)) + 1;

    lines.splice(at, 0, ...(imports.length > 0 ? [uuidImport] : ['', uuidImport]));

    const body = lines.findIndex((line, index) => index > classLine && line === '{');
    const traits = lines.findIndex((line, index) => index > body && /^ {4}use [A-Z][^;]*;$/.test(line));

    if (traits >= 0) {
        const names = lines[traits]!.replace(/^ {4}use |;$/g, '').split(',').map((name) => name.trim());

        lines[traits] = `    use ${[...names, 'HasUuids'].sort((a, b) => a.localeCompare(b)).join(', ')};`;
    } else {
        lines.splice(body + 1, 0, '    use HasUuids;', '');
    }

    return lines.join('\n');
}

/**
 * Moves a file of the kit from auto-incrementing keys to UUIDv7, which HasUuids makes. Foreign keys are
 * written with foreignIdFor(), which follows the key of the model it points at, so users can keep theirs.
 */
export function withUuids(path: string, content: string): string {
    if (path.startsWith('database/migrations/')) {
        return content
            .replaceAll('$table->id();', "$table->uuid('id')->primary();")
            .replaceAll('->nullableMorphs(', '->nullableUuidMorphs(')
            .replaceAll('->morphs(', '->uuidMorphs(');
    }

    if (path.endsWith('.php')) {
        return modelWithUuids(content);
    }

    return content.replace(/^export type Id = number;$/m, 'export type Id = string;');
}

/** The app's name for people, made from the folder name: acme-crm is "Acme Crm". The kit shows it beside the logo. */
export function appTitle(name: string): string {
    return basename(name)
        .split(/[-_\s]+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

/** Sets APP_NAME to the app's name, quoted because it can have spaces. */
export function withAppName(content: string, name: string): string {
    const title = appTitle(name).replaceAll('"', '');

    return title ? content.replace(/^APP_NAME=.*$/m, `APP_NAME="${title}"`) : content;
}

/** Puts the app's name in place of the kit's, as the README's title. */
export function withReadmeTitle(content: string, name: string): string {
    const title = appTitle(name);

    return title ? content.replace(/^# .*$/m, `# ${title}`) : content;
}

/** The kit names its Artisan commands app:domain:action. A new app uses its own name, as the code style asks. */
export function withCommandPrefix(content: string, name: string): string {
    const prefix = prefixOf(name);

    return prefix === 'app' ? content : content.replace(/(?<![\w:-])app:([a-z][a-z-]*:[a-z][a-z-]*)\b/g, `${prefix}:$1`);
}

/** Files that are re-indented. PHP keeps 4 spaces, and YAML 2. In Markdown, spaces say what belongs to a list. */
const reindented = (path: string): boolean => !/\.(?:php|ya?ml|md)$/.test(path) && !/(?:^|\/)composer\.json$/.test(path);

/** True when two parts are options of the same choice, such as billing:paddle and billing:stripe. */
const sameChoice = (one: string, other: string): boolean => one.includes(':') && other.includes(':') && one.split(':')[0] === other.split(':')[0];

/** True when a part is an option of a choice that belongs to the feature. */
const insideFeature = (kit: Kit, feature: string, part: string): boolean => kit.choices[part.split(':')[0]!]?.feature === feature && part.includes(':');

/** Makes every file of a new app from the kit and what was picked. */
export function buildKit(source: KitSource, picks: KitPicks, name?: string): BuiltKit {
    const { kit } = source;
    const parts = kitParts(kit, picks);
    const owners = new Map<string, string[]>();

    for (const { name: part, part: { files = [] } } of parts) {
        for (const glob of files) {
            const matched = [...source.files.keys()].filter((path) => matchesGlob(path, glob));

            if (matched.length === 0) {
                throw new Error(`kit.json: "${glob}" of ${part} matches no file.`);
            }

            for (const path of matched) {
                const current = owners.get(path) ?? [];

                if (current.length === 0 || current.includes(part)) {
                    owners.set(path, [...new Set([...current, part])]);
                } else if (current.every((owner) => sameChoice(owner, part))) {
                    // Options of one choice can share a file, such as a script two providers both use.
                    owners.set(path, [...current, part]);
                } else if (current.length === 1 && insideFeature(kit, current[0]!, part)) {
                    // An option can claim files inside its own feature's folders, such as the Stripe files of billing.
                    owners.set(path, [part]);
                } else {
                    throw new Error(`kit.json: ${path} belongs to both ${current.join(', ')} and ${part}.`);
                }
            }
        }
    }

    const on = new Set(parts.filter(({ on }) => on).map(({ name }) => name));
    const files = new Map<string, Buffer>([...source.files].filter(([path]) => owners.get(path)?.some((owner) => on.has(owner)) ?? true));

    for (const { name: part, part: { with: together = {} } } of parts) {
        for (const [other, { files: globs = [] }] of Object.entries(together)) {
            if (!kit.features[other]) {
                throw new Error(`kit.json: ${part} has files with "${other}", which is not a feature.`);
            }

            for (const glob of globs) {
                const matched = [...source.files.keys()].filter((path) => matchesGlob(path, glob));

                if (matched.length === 0) {
                    throw new Error(`kit.json: "${glob}" of ${part} with ${other} matches no file.`);
                }

                if (!on.has(part) || !on.has(other)) {
                    matched.forEach((path) => files.delete(path));
                }
            }
        }
    }

    for (const { part } of parts.filter(({ on, part }) => on && part.overlay)) {
        const overlay = source.overlays.get(part.overlay!);

        if (!overlay) {
            throw new Error(`kit.json: the folder ${part.overlay} is missing.`);
        }

        overlay.forEach((content, path) => files.set(path, content));
    }

    for (const { name: part, part: { moves = {} } } of parts.filter(({ on }) => on)) {
        for (const [from, to] of Object.entries(moves)) {
            const content = files.get(from);

            if (!content) {
                throw new Error(`kit.json: ${part} moves ${from}, which is not in the kit.`);
            }

            files.set(to, content);
            files.delete(from);
        }
    }

    const known = conditionNames(kit);
    const isOn = (condition: string) => on.has(condition);
    const built = new Map<string, Buffer | string>();

    for (const [path, buffer] of files) {
        if (buffer.includes(0)) {
            built.set(path, buffer);
            continue;
        }

        let content = applyMarkers(buffer.toString('utf8'), isOn, known, path);

        if (path === 'composer.json') {
            content = composerJson(content, parts);
        } else if (path === 'package.json') {
            content = packageJson(content, parts, name, picks.indent);
        } else if (path === '.env.example') {
            content = envExample(content, parts);

            if (name) {
                content = withAppName(content, name);
            }
        } else if (path === 'README.md' && name) {
            content = withReadmeTitle(content, name);
        }

        if (name && /\.(?:php|md)$/.test(path)) {
            content = withCommandPrefix(content, name);
        }

        if (picks.ids === 'uuid' && excluded(path, kit.uuid)) {
            content = withUuids(path, content);
        }

        built.set(path, reindented(path) && path !== 'package.json' ? reindent(content, picks.indent) : content);
    }

    const components = [...new Set([...kit.components, ...parts.filter(({ on }) => on).flatMap(({ part }) => part.components ?? [])])];

    return { files: built, components };
}

/** Writes a built kit into a folder. */
export function writeKit(cwd: string, { files }: BuiltKit): void {
    files.forEach((content, path) => write(cwd, path, content));
}
