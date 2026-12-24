import { McpServer, ResourceTemplate } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { findApps } from './apps';
import { CONFIG_FILE, NAME, SKILL, TITLE } from './brand';
import { edits, fileKeys, localise, pathOf, sourceOf, type Original } from './commands';
import { installedIcons, searchIcons } from './icons';
import { indentNames } from './indent';
import { addComponents, runQuietly, type Runner } from './mcp-add';
import { publishedFile } from './merge';
import { composerCommand, hash, installCommand, manager, packages, read, readConfig, type Config } from './project';
import { items, readRegistryFile, resolveItems, type RegistryItem } from './registry';
import { search } from './search';
import { styleFiles } from './style';

/** Settings whose name in config.ts is not the component's name in camel case. */
export const settingNames: Record<string, string> = { loaders: 'loader', 'code-block': 'code' };

export const settingName = (name: string): string => settingNames[name] ?? name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

const instructions = `${TITLE} is a library of flat Vue components that are copied into the project, which then owns them.
Before building UI: call get_project, find components with search_components, and read each one with view_component before using it.
Add missing components with the command from get_add_command. Find icons with search_icons, never by guessing names.
Before changing or replacing a component's own files, call diff_component to see what was already changed here.
Before putting content over a background or other texture, read get_patterns. Look at the page itself, in light and dark, before saying it is done, and call get_checklist.`;

const catalog = items.filter((item) => item.category !== 'Core');

/** Where a project without a config file would normally keep things. */
const usual = { css: 'resources/css/app.css', components: 'components/x', importPath: '@/components/x' };

/** Accepts "date-picker", "date picker", "DatePicker" and "XDatePicker". */
function find(given: string): RegistryItem {
    const name = given.trim().replace(/^X(?=[A-Z])/, '').replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase().replace(/[\s_]+/g, '-');
    const item = items.find((candidate) => candidate.name === name && candidate.name !== 'core');

    if (!item) {
        const close = search(given, 3).map((found) => found.item.name);

        throw new Error(`There is no component called "${given}".${close.length > 0 ? ` Did you mean ${close.join(', ')}?` : ''} Use search_components or list_components.`);
    }

    return item;
}

const library = (cwd: string, config: Config, key: string) => localise(readRegistryFile(sourceOf(cwd, key)), config);

/** Files you changed since the library wrote them, and whether the library has changed them since. */
function state(cwd: string, config: Config, item: RegistryItem): { edited: string[]; outdated: boolean } {
    const tracked = config.installed[item.name] ?? {};
    const edited: string[] = [];
    let outdated = false;

    for (const key of fileKeys(config, item)) {
        const known = tracked[key]?.split('@')[0];
        const mine = read(cwd, pathOf(config, key));
        const current = hash(library(cwd, config, key));

        if (mine !== undefined && hash(mine) !== known && hash(mine) !== current) {
            edited.push(pathOf(config, key));
        }

        outdated ||= known !== current;
    }

    return { edited, outdated };
}

/** The project's own copy of a guide matches the version it has, so it comes before the bundled one. */
function guideOf(cwd: string, item: RegistryItem): { text: string; note?: string } {
    const file = item.files.find((path) => path.endsWith('.md'))!;
    const config = readConfig(cwd);
    const bundled = () => localise(readRegistryFile('x', file), config ?? usual);

    if (!config?.installed[item.name]) {
        return { text: bundled() };
    }

    const mine = read(cwd, pathOf(config, file));
    const note = state(cwd, config, item).outdated ? `The library has a newer version of ${item.name} than this project. To get it: ${command(cwd, `update ${item.name}`)}` : undefined;

    return mine === undefined ? { text: bundled(), note: note && `${note} The guide below is the newer one.` } : { text: mine, note };
}

function command(cwd: string, rest: string): string {
    const tool = manager(cwd);
    // Yarn 1 has no dlx, and .yarnrc.yml marks the newer Yarn.
    const runner = tool === 'pnpm' ? 'pnpm dlx' : tool === 'bun' ? 'bunx' : tool === 'yarn' && read(cwd, '.yarnrc.yml') !== undefined ? 'yarn dlx' : 'npx';

    return `${runner} ${NAME}@latest ${rest}`;
}

const notSetUp = (cwd: string) => `${TITLE} is not set up here: there is no ${CONFIG_FILE} in ${cwd}. In the project's root, run: ${command(cwd, 'init')}`;

/** The app a request is about. A monorepo opened at its root keeps its apps in subfolders. */
type Place = {
    dir: string;
    /** The app's folder, when it is below the root. */
    folder?: string;
    /** The apps to choose from, when there are several and none was named. */
    several?: string[];
};

function placeOf(root: string, given?: string): Place {
    const apps = findApps(root);
    const wanted = given?.trim().replaceAll('\\', '/').replace(/^\.\//, '').replace(/\/+$/, '');

    if (wanted && wanted !== '.' && !apps.includes(wanted)) {
        throw new Error(`There is no ${TITLE} project at "${given}". ${apps.length > 0 ? `The projects here are: ${apps.join(', ')}.` : `No folder here has a ${CONFIG_FILE}.`}`);
    }

    const folder = wanted || (apps.length === 1 ? apps[0]! : undefined);

    if (folder && folder !== '.') {
        return { dir: join(root, folder), folder };
    }

    return apps.length > 1 && !folder ? { dir: root, several: apps } : { dir: root };
}

const choose = (apps: string[]) => `This folder holds several ${TITLE} projects: ${apps.join(', ')}. Call again with "project" set to the one you mean. Ask if it is not clear.`;

/** The place, for tools that cannot answer without knowing the app. */
function one(place: Place): Place {
    if (place.several) {
        throw new Error(choose(place.several));
    }

    return place;
}

/** Says where to run a command and where paths start, for an app below the root. */
const inFolder = ({ folder }: Place) => (folder ? ` in ${folder}` : '');

/** The code style skills the project has, such as coding-style and laravel-style. */
function codeStyle(cwd: string, config: Config): string {
    const present = styleFiles(config).filter((path) => existsSync(join(cwd, path)));

    return present.length > 0 ? `. Code style: ${present.join(', ')}` : '';
}

function describeProject(cwd: string, version: string): string {
    const config = readConfig(cwd);

    if (!config) {
        return notSetUp(cwd);
    }

    const present = packages(cwd);
    const framework = config.laravel ? 'Laravel' : present.nuxt ? 'Nuxt' : present.astro ? 'Astro' : 'Vite';
    const installed = items.filter((item) => item.name !== 'core' && config.installed[item.name]);
    const states = items.filter((item) => config.installed[item.name]).map((item) => ({ name: item.name, ...state(cwd, config, item) }));
    const outdated = states.filter((entry) => entry.outdated).map((entry) => entry.name);
    const edited = states.flatMap((entry) => entry.edited);

    return [
        `Framework: ${framework}`,
        `Components folder: ${config.components} (import from ${config.importPath})`,
        `Settings: ${config.components}/config.ts`,
        `Indentation: ${indentNames[config.indent ?? 4]}${config.laravel ? ' (PHP keeps 4 spaces)' : ''}${codeStyle(cwd, config)}`,
        `Installed (${installed.length}): ${installed.map((item) => item.name).join(', ') || 'none yet'}`,
        `Last written by ${NAME} ${config.version}. This server is ${version}.`,
        outdated.length > 0 ? `Newer versions are available for: ${outdated.join(', ')}. To get them: ${command(cwd, 'update')}` : 'Everything installed is up to date.',
        ...(edited.length > 0 ? [`Edited in this project (keep these changes, and see them with diff_component):\n${edited.join('\n')}`] : []),
    ].join('\n');
}

function listComponents(cwd: string, category?: string): string {
    const categories = [...new Set(catalog.map((item) => item.category))];
    const wanted = category && categories.find((name) => name.toLowerCase() === category.trim().toLowerCase());

    if (category && !wanted) {
        throw new Error(`There is no category called "${category}". Use one of: ${categories.join(', ')}.`);
    }

    const installed = readConfig(cwd)?.installed ?? {};

    return (wanted ? [wanted] : categories)
        .map((name) => `## ${name}\n${catalog.filter((item) => item.category === name).map((item) => `- ${item.name}${installed[item.name] ? ' (installed)' : ''}: ${item.description}`).join('\n')}`)
        .join('\n\n');
}

function searchComponents(cwd: string, query: string, limit: number): string {
    const found = search(query, limit);
    const installed = readConfig(cwd)?.installed ?? {};

    return found.length > 0
        ? found.map(({ item, reason }) => `- ${item.name}${installed[item.name] ? ' (installed)' : ''}: ${item.description} [${reason}]`).join('\n')
        : `Nothing matches "${query}". Try other words, or call list_components.`;
}

function viewComponent(place: Place, name: string): string {
    const { dir: cwd } = place;
    const item = find(name);
    const config = readConfig(cwd);
    const { text, note } = guideOf(cwd, item);
    const needed = resolveItems([item.name]);
    const dependencies = Object.keys(Object.assign({}, ...needed.map((each) => each.dependencies)) as Record<string, string>);
    const composer = config?.laravel ? Object.keys(item.laravel?.composer ?? {}) : [];
    const status = place.several
        ? choose(place.several)
        : config?.installed[item.name]
            ? `Installed in this project${inFolder(place)}.`
            : `Not installed. To add it, run${inFolder(place)}: ${command(cwd, `add ${item.name}`)}`;

    return [
        status,
        ...(note ? [note] : []),
        `Category: ${item.category}`,
        `Requires: ${item.requires.join(', ') || 'nothing else'}`,
        `Packages: ${[...dependencies, ...composer].join(', ') || 'none'}`,
        `Files: ${item.files.join(', ')}`,
        '',
        text.trim(),
    ].join('\n');
}

export type Example = { heading: string; lang: string; code: string };

/** The code blocks of a guide, each under the heading it belongs to. */
export function examplesIn(guide: string): Example[] {
    const found: Example[] = [];
    let heading = 'Use';
    let open: Example | undefined;

    for (const line of guide.split(/\r?\n/)) {
        const fence = /^```(\w*)/.exec(line);

        if (open) {
            if (fence) {
                found.push(open);
                open = undefined;
            } else {
                open.code += `${line}\n`;
            }
        } else if (fence) {
            open = { heading, lang: fence[1]!, code: '' };
        } else {
            heading = /^##+ (.+)/.exec(line)?.[1] ?? heading;
        }
    }

    return found;
}

function getExamples(cwd: string, name: string, topic?: string): string {
    const item = find(name);
    const { text, note } = guideOf(cwd, item);
    const all = examplesIn(text);
    const wanted = topic?.toLowerCase().match(/[a-z\d]+/g) ?? [];
    const inHeading = all.filter((example) => wanted.length > 0 && wanted.every((word) => example.heading.toLowerCase().includes(word)));
    const inCode = all.filter((example) => wanted.length > 0 && wanted.every((word) => `${example.heading} ${example.code}`.toLowerCase().includes(word)));
    const chosen = wanted.length === 0 ? all : inHeading.length > 0 ? inHeading : inCode;

    if (chosen.length === 0) {
        return `No example of ${item.name} mentions "${topic}". Its examples are: ${[...new Set(all.map((example) => example.heading))].join(', ') || 'none'}.`;
    }

    return [...(note ? [note] : []), ...chosen.map((example) => `### ${example.heading}\n\`\`\`${example.lang}\n${example.code}\`\`\``)].join('\n\n');
}

function getAddCommand(place: Place, names: string[]): string {
    const { dir: cwd } = place;
    const config = readConfig(cwd);
    const chosen = names.map((name) => find(name).name);
    const installed = config?.installed ?? {};
    const needed = resolveItems(chosen).filter((item) => !installed[item.name]);
    const dependencies = Object.assign({}, ...needed.map((item) => item.dependencies)) as Record<string, string>;
    const composer = Object.assign({}, ...needed.map((item) => (config?.laravel ? item.laravel?.composer : {}))) as Record<string, string>;
    const installs = read(cwd, 'package.json') === undefined ? [] : [installCommand(cwd, dependencies), composerCommand(cwd, composer)].filter((each) => each !== undefined);

    return [
        ...(config ? [] : [notSetUp(cwd)]),
        `Run in ${place.folder ?? "the project's root"}: ${command(cwd, `add ${chosen.join(' ')}`)}`,
        needed.length > 0 ? `This adds: ${needed.map((item) => item.name).join(', ')}` : 'These are already installed. The command brings them up to date and keeps edited files.',
        ...(installs.length > 0 ? [`It also runs: ${installs.map((each) => each.join(' ')).join(' and ')}`] : []),
    ].join('\n');
}

/** The text from a property to its closing brace, with any comment above it. */
function block(source: string, property: RegExp): string | undefined {
    const match = property.exec(source);

    if (!match) {
        return undefined;
    }

    const comment = /(?:[ \t]*\/\*\*(?:(?!\*\/)[\s\S])*\*\/\r?\n)?$/.exec(source.slice(0, match.index))![0];
    let depth = 0;

    for (let at = match.index + match[0].length - 1; at < source.length; at++) {
        depth += source[at] === '{' ? 1 : source[at] === '}' ? -1 : 0;

        if (depth === 0) {
            return `${comment}${source.slice(match.index, at + 1)}`;
        }
    }

    return undefined;
}

function getSettings(cwd: string, name?: string): string {
    const config = readConfig(cwd);
    const folder = config?.components ?? usual.components;
    const types = (config && read(cwd, `${folder}/lib/define-config.ts`)) || readRegistryFile('x', 'lib', 'define-config.ts');
    const mine = config && read(cwd, `${folder}/config.ts`);

    if (!name) {
        return [
            `Settings live in ${folder}/config.ts. A prop on a component still wins over a setting.`,
            mine ? `This project's file:\n${mine.trim()}` : notSetUp(cwd),
            `Everything that can be set:\n${types.slice(types.indexOf('type Side')).trim()}`,
        ].join('\n\n');
    }

    const item = find(name);
    const key = settingName(item.name);
    const allowed = block(types, new RegExp(`^[ \\t]*${key}\\?: \\{`, 'm'));

    if (!allowed) {
        return `${item.name} has no project-wide settings. Set its props where you use it.`;
    }

    const current = mine && block(mine, new RegExp(`^[ \\t]*${key}: \\{`, 'm'));

    return [
        `Set ${item.name} for the whole app under components.${key} in ${folder}/config.ts. A prop on the component still wins.`,
        `Allowed (Side, Align and Position are the usual sides and corners):\n${allowed}`,
        !config ? notSetUp(cwd) : current ? `This project has:\n${current}` : 'This project does not set it, so the defaults apply.',
    ].join('\n\n');
}

function getChecklist(cwd: string): string {
    const skill = localise(readRegistryFile('ai', 'SKILL.md'), readConfig(cwd) ?? usual).replaceAll('{{skill}}', SKILL);
    const section = (title: string) => skill.split(/^## /m).find((part) => part.startsWith(title))!;
    const rules = (title: string) => section(title).split('\n').filter((line) => line.startsWith('- ')).join('\n');

    return [
        'Check the page against each of these before calling it done.',
        `## Design rules\n${rules('Design rules')}`,
        `## Using components\n${rules('Using components')}`,
        '## Done\nIt works by keyboard, in light and dark, at 360px wide, and every control has an accessible name. Where text sits over a background, a screenshot shows it easy to read.',
    ].join('\n\n');
}

function findIcons(cwd: string, query: string, limit: number): string {
    const icons = installedIcons(cwd);

    if (!icons) {
        throw new Error(`@dunarc/icons is not installed here. The components bring it: ${readConfig(cwd) ? `run ${manager(cwd)} install` : command(cwd, 'init')}`);
    }

    const config = readConfig(cwd);
    const lucide = config && /\bset:\s*lucide\b/.test(read(cwd, `${config.components}/config.ts`) ?? '');
    const found = searchIcons(icons, query, limit);

    return [
        ...(lucide ? ['This project uses Lucide icons (icons.set in config.ts), so import page icons from @lucide/vue. The names below are from @dunarc/icons.'] : []),
        found.length > 0
            ? `${found.map((icon) => `- ${icon.name}: ${icon.tags.join(', ')}`).join('\n')}\n\nimport { ${found[0]!.name} } from '@dunarc/icons';\n<${found[0]!.name} class="size-5" />`
            : `No icon matches "${query}". Try a simpler word, such as the thing it shows.`,
    ].join('\n\n');
}

/** Longer than this crowds out the rest of the agent's context. */
const longest = 40_000;

function diffComponent(cwd: string, original: Original, name?: string): string {
    const item = name ? find(name) : undefined;
    const config = readConfig(cwd);

    if (!config) {
        return notSetUp(cwd);
    }

    if (item && !config.installed[item.name]) {
        return `${item.name} is not installed here, so there is nothing to compare.`;
    }

    const found = edits(cwd, item ? [item.name] : [], original);

    if (found.length === 0) {
        return `Nothing ${item ? `in ${item.name}` : 'the library wrote'} has been edited in this project.`;
    }

    const block = (title: string, text: string) => `${title}\n\`\`\`diff\n${text.trimEnd()}\n\`\`\``;
    const shown: string[] = ['Lines with - are in the library version, and lines with + are in the newer one.'];
    const left: string[] = [];
    let size = 0;

    for (const edit of found) {
        const part = [
            `## ${edit.path} (${edit.name})`,
            edit.yours === undefined
                ? 'Deleted in this project.'
                : block(edit.againstCurrent ? "This file against the library's current version, because the one it started from could not be fetched. Some lines may be the library's changes:" : 'Changed in this project:', edit.yours),
            ...(edit.theirs ? [block('The library has changed this file since:', edit.theirs)] : []),
        ].join('\n\n');

        if (size > 0 && size + part.length > longest) {
            left.push(`${edit.path} (${edit.name})`);
        } else {
            shown.push(part);
            size += part.length;
        }
    }

    return [...shown, ...(left.length > 0 ? [`Also edited, and left out to keep this short. Ask for one component to see it:\n${left.join('\n')}`] : [])].join('\n\n');
}

/** The project's own copy of the AI skill, or the library's when there is none. */
function skillOf(cwd: string): string {
    const config = readConfig(cwd);

    return read(cwd, `.agents/skills/${SKILL}/SKILL.md`) ?? localise(readRegistryFile('ai', 'SKILL.md'), config ?? usual).replaceAll('{{skill}}', SKILL);
}

/** Guides and the AI skill, for agents that read resources. */
function addResources(server: McpServer, root: string): void {
    const markdown = 'text/markdown';

    server.registerResource('skill', `${NAME}://skill`, { title: `${TITLE} rules`, description: 'How to build with the components, and the design rules.', mimeType: markdown }, async (uri) => ({
        contents: [{ uri: uri.href, mimeType: markdown, text: skillOf(placeOf(root).dir) }],
    }));

    const guides = new ResourceTemplate(`${NAME}://components/{name}`, {
        list: async () => ({ resources: catalog.map((item) => ({ uri: `${NAME}://components/${item.name}`, name: item.name, description: item.description, mimeType: markdown })) }),
        complete: { name: (typed) => catalog.map((item) => item.name).filter((name) => name.startsWith(typed)) },
    });

    server.registerResource('component', guides, { title: 'Component guide', description: 'The full guide of one component.', mimeType: markdown }, async (uri, { name }) => {
        const { text, note } = guideOf(placeOf(root).dir, find(String(name)));

        return { contents: [{ uri: uri.href, mimeType: markdown, text: note ? `> ${note}\n\n${text}` : text }] };
    });
}

/** Ready-made requests that people pick in their agent. */
function addPrompts(server: McpServer, root: string): void {
    const ask = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] });

    server.registerPrompt('build_page', { title: `Build a page with ${TITLE}`, description: 'Plan and build one page with the right components.', argsSchema: z.object({ page: z.string().describe('What the page is for, such as "orders with filters"') }) }, ({ page }) =>
        ask(`Build this page with ${TITLE}: ${page}

1. Call get_project.
2. Find the components with search_components, and read each with view_component.
3. Add the missing ones with the command from get_add_command.
4. Build the page, taking icons from search_icons.
5. Call get_checklist and check the page against it.`),
    );

    server.registerPrompt('review_page', { title: `Review a page against ${TITLE}'s rules`, description: 'Check a page and list what breaks the rules.', argsSchema: z.object({ page: z.string().optional().describe('The file or page to check') }) }, ({ page }) =>
        ask(`Review ${page || 'the page I am working on'} against ${TITLE}'s rules below. List each problem with its file and line, and how to fix it. Do not change anything until I say so.

${getChecklist(placeOf(root).dir)}`),
    );
}

const component = z.string().describe('Component name, such as "date-picker"');
const project = z.string().optional().describe('Only in a monorepo: the app\'s folder, such as "apps/web"');

export type ServerOptions = {
    /** Offers add_components, which writes to the project. */
    allowAdd?: boolean;
    /** Runs npm and Composer. Tests replace it. */
    run?: Runner;
    /** Reads a file as an older version published it. Tests replace it. */
    original?: Original;
};

/** The server with every tool, for the project in `cwd`. */
export function createServer(
    cwd: string,
    version: string,
    { allowAdd = false, run = runQuietly, original = (source, from) => publishedFile(`${NAME}@${from}`, source) }: ServerOptions = {},
): McpServer {
    const server = new McpServer({ name: NAME, title: TITLE, version }, { instructions: allowAdd ? `${instructions}\nYou can add components yourself with add_components.` : instructions });
    // Two adds at once would overwrite each other's records, so each waits for the one before.
    let adding: Promise<unknown> = Promise.resolve();

    function tool<Shape extends z.ZodRawShape>(name: string, title: string, description: string, shape: Shape, answer: (input: z.output<z.ZodObject<Shape>>, place: Place) => string, openWorld = false): void {
        server.registerTool(name, { title, description, inputSchema: z.object({ ...shape, project }), annotations: { readOnlyHint: true, openWorldHint: openWorld } }, async (input) => {
            const given = input as z.output<z.ZodObject<Shape>> & { project?: string };

            return { content: [{ type: 'text' as const, text: answer(given, placeOf(cwd, given.project)) }] };
        });
    }

    tool('get_project', 'Read the project', `The project's framework, components folder, installed ${TITLE} components, updates and edited files.`, {}, (_, place) =>
        place.several ? choose(place.several) : [...(place.folder ? [`Project folder: ${place.folder} (paths below are inside it, and commands run there)`] : []), describeProject(place.dir, version)].join('\n'),
    );

    tool('diff_component', 'See what was changed', 'What was changed in the component files of this project, and what the library has changed since. Without a name, every edited file.', { name: component.optional() }, ({ name }, place) => diffComponent(one(place).dir, original, name), true);

    tool('list_components', 'List components', `Every ${TITLE} component, grouped by category, with a one-line description.`, { category: z.string().optional().describe('Only this category, such as "Form fields"') }, ({ category }, place) => listComponents(place.dir, category));

    tool('search_components', 'Search components', 'Finds components for a need, such as "pick a date range", "upload files" or "confirm before delete". Best matches first.', { query: z.string().describe('What the page needs, in a few words'), limit: z.number().int().min(1).max(30).default(8) }, ({ query, limit }, place) => searchComponents(place.dir, query, limit));

    tool('view_component', 'Read a component guide', 'The full guide of one component: use, props, events, accessibility, and what it requires. Read it before using the component.', { name: component }, ({ name }, place) => viewComponent(place, name));

    tool('get_examples', 'Get code examples', 'Code examples from one component\'s guide, each under its heading.', { name: component, topic: z.string().optional().describe('Only examples about this, such as "range" or "laravel"') }, ({ name, topic }, place) => getExamples(place.dir, name, topic));

    tool('get_add_command', 'Get the add command', 'The command that adds components to this project, with everything it brings. Run it in the terminal.', { names: z.array(component).min(1) }, ({ names }, place) => getAddCommand(one(place), names));

    tool('get_settings', 'Read the settings', 'What can be set in config.ts for one component or the whole app, and what this project sets. Prefer a setting to repeating a prop.', { name: component.optional() }, ({ name }, place) => getSettings(one(place).dir, name));

    // The icon pack is the same in every app, so any app that has it will do.
    tool('search_icons', 'Search icons', 'Finds icons in @dunarc/icons by what they show or mean, such as "delete" or "bell", with the import line.', { query: z.string().describe('What the icon should show or mean'), limit: z.number().int().min(1).max(50).default(10) }, ({ query, limit }, place) =>
        findIcons(place.several?.map((app) => join(cwd, app)).find((app) => installedIcons(app)) ?? place.dir, query, limit),
    );

    tool('get_patterns', 'Get the patterns', 'How components fit together on a page, such as text over a background, and what to check. Read it before putting content over a texture.', {}, () => readRegistryFile('ai', 'patterns.md'));

    tool('get_checklist', 'Get the checklist', `${TITLE}'s rules to check a page against before calling it done.`, {}, (_, place) => getChecklist(place.dir));

    if (allowAdd) {
        server.registerTool(
            'add_components',
            {
                title: 'Add components',
                description: 'Adds components to this project with what they require, and installs their packages. Files edited in the project are never replaced.',
                inputSchema: z.object({ names: z.array(component).min(1), project }),
                annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
            },
            async ({ names, project: given }) => {
                const place = one(placeOf(cwd, given));
                const chosen = names.map((name) => find(name).name);
                const next = adding.then(() => addComponents(place.dir, chosen, version, run));

                adding = next.catch(() => {});

                const { text, failed } = await next;

                return { content: [{ type: 'text' as const, text: place.folder ? `In ${place.folder}:\n\n${text}` : text }], isError: failed };
            },
        );
    }

    addResources(server, cwd);
    addPrompts(server, cwd);

    return server;
}

/** Talks over stdin and stdout, so nothing else may print there. */
export function serve(cwd: string, version: string, options: ServerOptions = {}): void {
    serveStdio(() => createServer(cwd, version, options));
}
