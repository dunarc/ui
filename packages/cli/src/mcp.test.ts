import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { describe, expect, it } from 'vitest';
import { findApps } from './apps';
import { setUpClient } from './clients';
import { add, init } from './commands';
import { searchIcons } from './icons';
import { createServer, examplesIn, settingName, type ServerOptions } from './mcp';
import { runQuietly } from './mcp-add';
import { hash, manager, readConfig, writeConfig } from './project';
import { items, readRegistryFile } from './registry';
import { search } from './search';
import { defaultTheme } from './theme';

function folder(files: Record<string, string> = {}): string {
    const cwd = mkdtempSync(join(tmpdir(), 'dunarc-mcp-'));
    const all = {
        'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }),
        artisan: '',
        'resources/js/app.ts': '',
        'resources/css/app.css': "@import 'tailwindcss';\n",
        ...files,
    };

    for (const [path, content] of Object.entries(all)) {
        mkdirSync(dirname(join(cwd, path)), { recursive: true });
        writeFileSync(join(cwd, path), content);
    }

    return cwd;
}

async function project(names: string[] = []): Promise<string> {
    const cwd = folder();

    await init(cwd, { ...defaultTheme, loader: 'ring', install: false, version: '1.0.0' });
    await add(cwd, names, { install: false, version: '1.0.0', replace: () => false });

    return cwd;
}

async function connect(cwd: string, options?: ServerOptions) {
    const [near, far] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '1.0.0' });

    await createServer(cwd, '1.0.0', options).connect(far);
    await client.connect(near);

    const call = async (name: string, input: Record<string, unknown> = {}) => {
        const result = await client.callTool({ name, arguments: input });

        return { text: (result.content as { text: string }[])[0]!.text, failed: result.isError === true };
    };

    return { client, call };
}

describe('tools', () => {
    it('are listed, and only read', async () => {
        const { client } = await connect(folder());
        const { tools } = await client.listTools();

        expect(tools.map((tool) => tool.name)).toEqual(['get_project', 'diff_component', 'list_components', 'search_components', 'view_component', 'get_examples', 'get_add_command', 'get_settings', 'search_icons', 'get_patterns', 'get_checklist']);
        expect(tools.every((tool) => tool.annotations?.readOnlyHint && tool.description)).toBe(true);
    });

    it('says how to set up a project that is not', async () => {
        const { call } = await connect(folder());

        expect((await call('get_project')).text).toContain('npx dunarc@latest init');
        expect((await call('view_component', { name: 'button' })).text).toContain('Not installed');
    });

    it('describes the project, its edits and what has moved on', async () => {
        const cwd = await project(['button', 'card']);
        const { call } = await connect(cwd);
        const config = readConfig(cwd)!;
        const card = join(cwd, config.components, 'card/XCard.vue');

        expect((await call('get_project')).text).toContain('Everything installed is up to date.');

        writeFileSync(card, `${readFileSync(card, 'utf8')}<!-- mine -->\n`);
        // As if the library had since changed the button's guide.
        config.installed.button!['button/button.md'] = `${hash('old')}@0.9.0`;
        writeFileSync(join(cwd, config.components, 'button/button.md'), '# XButton\n\nThe old guide.\n');
        writeConfig(cwd, config);

        const { text } = await call('get_project');

        expect(text).toContain('Framework: Laravel');
        expect(text).toMatch(/Installed \(\d+\): .*button.*card/);
        expect(text).toContain('Newer versions are available for: button');
        expect(text).toContain('card/XCard.vue');

        const guide = (await call('view_component', { name: 'button' })).text;

        expect(guide).toContain('The old guide.');
        expect(guide).toContain('newer version of button');
    });

    it('lists by category and marks what is installed', async () => {
        const { call } = await connect(await project(['dialog']));
        const all = (await call('list_components')).text;

        expect(all).toContain('## Overlays');
        expect(all).toContain('- dialog (installed)');
        expect(all).not.toContain('- core');
        expect((await call('list_components', { category: 'backgrounds' })).text).toContain('starfield');
        expect((await call('list_components', { category: 'nope' })).failed).toBe(true);
    });

    it('shows a guide under any form of the name', async () => {
        const { call } = await connect(folder());

        for (const name of ['date-picker', 'XDatePicker', 'date picker', 'DatePicker']) {
            expect((await call('view_component', { name })).text).toContain('# XDatePicker');
        }

        const unknown = await call('view_component', { name: 'modal' });

        expect(unknown.failed).toBe(true);
        expect(unknown.text).toContain('Did you mean dialog');
    });

    it('gives examples for a topic, and names them when none match', async () => {
        const { call } = await connect(folder());
        const range = (await call('get_examples', { name: 'date-picker', topic: 'range presets' })).text;

        expect(range).toContain('### Range presets');
        expect(range).not.toContain('### A time only');
        expect((await call('get_examples', { name: 'date-picker', topic: 'zebra' })).text).toContain('A date range');
    });

    it('gives the add command in the project’s package manager, with all it brings', async () => {
        const cwd = folder({ 'pnpm-lock.yaml': '' });
        const { call } = await connect(cwd);
        const { text } = await call('get_add_command', { names: ['address-card'] });

        expect(text).toContain('pnpm dlx dunarc@latest add address-card');
        expect(text).toMatch(/This adds: .*card.*countries.*address-card/);
        expect(text).toContain('pnpm add ');
    });

    it('shows what can be set and what the project sets', async () => {
        const { call } = await connect(await project(['drawer']));
        const drawer = (await call('get_settings', { name: 'drawer' })).text;

        expect(drawer).toContain("side?: 'left' | 'right'");
        expect(drawer).toContain("drawer: { side: 'right', size: 'md', floating: true }");
        expect((await call('get_settings', { name: 'loaders' })).text).toContain('components.loader');
        expect((await call('get_settings', { name: 'card' })).text).toContain('no project-wide settings');
        expect((await call('get_settings')).text).toContain('defineXConfig');
    });

    it('takes the checklist from the AI skill', async () => {
        const { call } = await connect(await project());
        const { text } = await call('get_checklist');

        expect(text).toContain('**Flat.**');
        expect(text).toContain('360px');
        expect(text).not.toContain('{{');
    });

    it('asks for a clean area under text over a background, and for a look at the page', async () => {
        const { call } = await connect(await project());
        const { text } = await call('get_checklist');

        expect(text).toContain('Text over a background is readable.');
        expect(text).toContain('scrim');
        expect(text).toContain('a screenshot shows it easy to read');
    });

    it('gives the patterns, starting with text over a background', async () => {
        const { call } = await connect(await project());
        const { text } = await call('get_patterns');

        expect(text).toContain('## Text over a background');
        expect(text).toContain('<XDotGrid :gap="22" fade="center" scrim');
        expect(text).toContain('bg-card');
    });
});

describe('diff_component', () => {
    const fileOf = (cwd: string, path: string) => join(cwd, readConfig(cwd)!.components, path);
    const edit = (cwd: string, path: string, line = '<!-- mine -->') => writeFileSync(fileOf(cwd, path), `${readFileSync(fileOf(cwd, path), 'utf8')}${line}\n`);

    it('says when nothing was edited, or the component is not there', async () => {
        const { call } = await connect(await project(['card']));

        expect((await call('diff_component')).text).toContain('Nothing the library wrote has been edited');
        expect((await call('diff_component', { name: 'card' })).text).toContain('Nothing in card has been edited');
        expect((await call('diff_component', { name: 'dialog' })).text).toContain('not installed here');
    });

    it('shows your own changes, and the files you deleted', async () => {
        const cwd = await project(['card', 'button']);
        const { call } = await connect(cwd);

        edit(cwd, 'card/XCard.vue');
        rmSync(fileOf(cwd, 'card/card.md'));

        const { text } = await call('diff_component', { name: 'card' });

        expect(text).toContain('card/XCard.vue (card)');
        expect(text).toContain('Changed in this project:');
        expect(text).toContain('+<!-- mine -->');
        expect(text).toContain('Deleted in this project.');
        expect(text).not.toContain('could not be fetched');
    });

    it('keeps the library’s changes apart from yours', async () => {
        const cwd = await project(['card']);
        const current = readFileSync(fileOf(cwd, 'card/XCard.vue'), 'utf8');
        const older = `${current}<!-- old library line -->\n`;
        const config = readConfig(cwd)!;

        config.installed.card!['card/XCard.vue'] = `${hash(older)}@0.9.0`;
        writeConfig(cwd, config);
        writeFileSync(fileOf(cwd, 'card/XCard.vue'), `<!-- mine -->\n${older}`);

        const { call } = await connect(cwd, { original: () => older });
        const { text } = await call('diff_component', { name: 'card' });
        const [yours, theirs] = text.split('The library has changed this file since:');

        expect(yours).toContain('+<!-- mine -->');
        expect(yours).not.toContain('old library line');
        expect(theirs).toContain('-<!-- old library line -->');
        expect(theirs).not.toContain('mine');

        const offline = await connect(cwd, { original: () => undefined });

        expect((await offline.call('diff_component', { name: 'card' })).text).toContain('could not be fetched');
    });
});

describe('monorepos', () => {
    /** A repository whose apps are in subfolders, set up as each name says. */
    async function monorepo(apps: Record<string, string[]>, files: Record<string, string> = {}): Promise<string> {
        const root = folder(files);

        for (const [app, names] of Object.entries(apps)) {
            const cwd = join(root, app);

            cpSync(await project(names), cwd, { recursive: true });
        }

        return root;
    }

    it('finds the apps below the root, and skips what was installed', async () => {
        const root = await monorepo({ 'apps/web': [], admin: [], 'node_modules/other': [] });

        expect(findApps(root)).toEqual(['admin', 'apps/web']);
        expect(findApps(join(root, 'admin'))).toEqual(['.']);
        expect(findApps(folder())).toEqual([]);
    });

    it('uses the only app without being told', async () => {
        const root = await monorepo({ 'apps/web': ['card'] });
        const { call } = await connect(root);

        expect((await call('get_project')).text).toContain('Project folder: apps/web');
        expect((await call('list_components')).text).toContain('- card (installed)');
        expect((await call('view_component', { name: 'card' })).text).toContain('Installed in this project in apps/web.');
        expect((await call('get_add_command', { names: ['dialog'] })).text).toContain('Run in apps/web: npx dunarc@latest add dialog');
    });

    it('asks which app when there are several', async () => {
        const root = await monorepo({ admin: [], web: ['card'] });
        const { call } = await connect(root);

        expect((await call('get_project')).text).toContain('admin, web');

        const unnamed = await call('get_add_command', { names: ['dialog'] });

        expect(unnamed.failed).toBe(true);
        expect(unnamed.text).toContain('admin, web');
        expect((await call('get_project', { project: 'web/' })).text).toMatch(/Installed \(\d+\): .*card/);
        expect((await call('view_component', { name: 'card' })).failed).toBe(false);
        expect((await call('search_components', { query: 'card' })).failed).toBe(false);
        expect((await call('get_project', { project: '../elsewhere' })).failed).toBe(true);
    });

    it('adds components to the app that was named', async () => {
        const root = await monorepo({ admin: [], web: [] });
        const ran: string[] = [];
        const { call } = await connect(root, { allowAdd: true, run: async (cwd) => (ran.push(cwd), '') });

        expect((await call('add_components', { names: ['date-picker'] })).failed).toBe(true);

        const { text } = await call('add_components', { names: ['date-picker'], project: 'web' });

        expect(text).toContain('In web:');
        expect(readConfig(join(root, 'web'))!.installed['date-picker']).toBeDefined();
        expect(readConfig(join(root, 'admin'))!.installed['date-picker']).toBeUndefined();
        expect(ran).toContain(join(root, 'web'));
    });

    it('uses the workspace’s package manager in an app without a lock file', () => {
        const root = folder({ 'pnpm-workspace.yaml': 'packages:\n  - apps/*\n', 'pnpm-lock.yaml': '', 'apps/web/package.json': '{}', 'apps/own/package-lock.json': '{}', '.git/HEAD': '' });

        expect(manager(join(root, 'apps/web'))).toBe('pnpm');
        expect(manager(join(root, 'apps/own'))).toBe('npm');
        expect(manager(folder({ 'yarn.lock': '', 'package.json': '{"workspaces":["app"]}', 'app/package.json': '{}' }) + '/app')).toBe('yarn');
        // A lock file further up that belongs to no workspace is someone else's.
        expect(manager(folder({ 'yarn.lock': '', 'app/package.json': '{}' }) + '/app')).toBe('npm');
    });
});

describe('add_components', () => {
    const allowed = (cwd: string, ran: string[] = []) => connect(cwd, { allowAdd: true, run: async (_, command) => (ran.push(command.join(' ')), '') });

    it('is not offered unless the setup allows it', async () => {
        const cwd = await project();
        const off = await connect(cwd);
        const { tools } = await (await allowed(cwd)).client.listTools();

        expect((await off.client.listTools()).tools.map((tool) => tool.name)).not.toContain('add_components');
        expect(tools.find((tool) => tool.name === 'add_components')!.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: false });
    });

    it('adds components with what they require, and installs their packages', async () => {
        const cwd = await project();
        const ran: string[] = [];
        const { call } = await allowed(cwd, ran);
        const { text, failed } = await call('add_components', { names: ['XAddressCard'] });

        expect(failed).toBe(false);
        expect(text).toMatch(/Added: .*card.*countries.*address-card/);
        expect(Object.keys(readConfig(cwd)!.installed)).toEqual(expect.arrayContaining(['card', 'countries', 'address-card']));
        expect(ran.join('\n')).toContain('npm install ');
    });

    it('never replaces a file edited in the project', async () => {
        const cwd = await project(['button']);
        const config = readConfig(cwd)!;
        const button = join(cwd, config.components, 'button/XButton.vue');
        const mine = `${readFileSync(button, 'utf8')}<!-- mine -->\n`;
        const { call } = await allowed(cwd);

        writeFileSync(button, mine);
        await call('add_components', { names: ['button'] });

        expect(readFileSync(button, 'utf8')).toBe(mine);

        // As if the library had changed the same file since, with no older copy to merge from.
        delete config.installed.button!['button/XButton.vue'];
        writeConfig(cwd, config);

        const { text } = await call('add_components', { names: ['button'] });

        expect(text).toContain('Left as they are');
        expect(readFileSync(button, 'utf8')).toBe(mine);
    });

    it('keeps every record when asked twice at once', async () => {
        const cwd = await project();
        const { call } = await allowed(cwd);

        await Promise.all([call('add_components', { names: ['card'] }), call('add_components', { names: ['badge'] })]);

        expect(Object.keys(readConfig(cwd)!.installed)).toEqual(expect.arrayContaining(['card', 'badge']));
    });

    it('reports a failed install and keeps the files', async () => {
        const cwd = await project();
        const { call } = await connect(cwd, { allowAdd: true, run: async () => Promise.reject(new Error('no network')) });
        const { text, failed } = await call('add_components', { names: ['dialog'] });

        expect(failed).toBe(true);
        expect(text).toContain('no network');
        expect(readConfig(cwd)!.installed.dialog).toBeDefined();
    });

    it('collects what an installer prints, and gives it no input', async () => {
        const script = "process.stdin.on('data', () => {}); process.stdin.on('end', () => console.log('out')); console.error('err')";

        await expect(runQuietly(tmpdir(), [process.execPath, '-e', script])).resolves.toMatch(/err[\s\S]*out/);
        await expect(runQuietly(tmpdir(), [process.execPath, '-e', "console.log('broke'); process.exit(1)"])).rejects.toThrow('broke');
    });

    it('is turned on by mcp init --allow-add, and off again without it', () => {
        const cwd = folder();
        const args = () => JSON.parse(readFileSync(join(cwd, '.cursor/mcp.json'), 'utf8')).mcpServers.dunarc.args;

        setUpClient(cwd, 'cursor', true);
        expect(args()).toEqual(['-y', 'dunarc@latest', 'mcp', '--allow-add', '--cwd', '${workspaceFolder}']);
        expect(setUpClient(cwd, 'codex', true).text).toContain('"mcp", "--allow-add"]');
        setUpClient(cwd, 'cursor');
        expect(args()).not.toContain('--allow-add');
    });
});

describe('icons', () => {
    const pack = JSON.parse(readFileSync(new URL('../../icons/dist/meta.json', import.meta.url), 'utf8')).icons;

    it.each([['delete', 'Trash'], ['bell', 'Bell'], ['notification bell icon', 'Bell'], ['arrow up right', 'ArrowUpRight'], ['ArrowLeft', 'ArrowLeft'], ['close', 'Close'], ['add new', 'Plus']])('finds "%s"', (query, expected) => {
        expect(searchIcons(pack, query, 3).map((icon) => icon.name)).toContain(expected);
    });

    it('reads the pack the project has, even from a folder above', async () => {
        const meta = JSON.stringify({ icons: [{ name: 'Rocket', group: 'Things', tags: ['launch'] }] });
        const cwd = folder({ 'node_modules/@dunarc/icons/dist/meta.json': meta, 'apps/web/package.json': '{}' });
        const { call } = await connect(join(cwd, 'apps/web'));
        const { text } = await call('search_icons', { query: 'launch' });

        expect(text).toContain("import { Rocket } from '@dunarc/icons';");
        expect((await call('search_icons', { query: 'zebra' })).text).toContain('No icon matches');
    });

    it('says when the pack is missing', async () => {
        const { call } = await connect(folder());
        const result = await call('search_icons', { query: 'bell' });

        expect(result.failed).toBe(true);
        expect(result.text).toContain('not installed');
    });
});

describe('resources and prompts', () => {
    const first = (result: { contents: unknown[] }) => (result.contents[0] as { text: string }).text;

    it('offers the skill and every guide', async () => {
        const { client } = await connect(folder());
        const { resources } = await client.listResources();

        expect(resources.map((resource) => resource.uri)).toEqual(expect.arrayContaining(['dunarc://skill', 'dunarc://components/date-picker']));
        expect(resources.map((resource) => resource.uri)).not.toContain('dunarc://components/core');
        expect(first(await client.readResource({ uri: 'dunarc://components/date-picker' }))).toContain('# XDatePicker');
        expect(first(await client.readResource({ uri: 'dunarc://skill' }))).not.toContain('{{');
        await expect(client.readResource({ uri: 'dunarc://components/nope' })).rejects.toThrow('nope');
    });

    it('reads the project’s own skill', async () => {
        const { client } = await connect(folder({ '.agents/skills/dunarc-ui/SKILL.md': '# Ours\n' }));

        expect(first(await client.readResource({ uri: 'dunarc://skill' }))).toBe('# Ours\n');
    });

    it('offers prompts to build and review a page', async () => {
        const { client } = await connect(folder());
        const text = async (name: string, input: Record<string, string>) => ((await client.getPrompt({ name, arguments: input })).messages[0]!.content as { text: string }).text;

        expect((await client.listPrompts()).prompts.map((prompt) => prompt.name)).toEqual(['build_page', 'review_page']);
        expect(await text('build_page', { page: 'orders' })).toContain('orders');
        expect(await text('review_page', {})).toContain('**Flat.**');
    });
});

describe('mcp init', () => {
    const json = (cwd: string, path: string) => JSON.parse(readFileSync(join(cwd, path), 'utf8'));

    it('writes each client’s own file', () => {
        const cwd = folder();

        expect(setUpClient(cwd, 'claude')).toMatchObject({ path: '.mcp.json', status: 'written' });
        setUpClient(cwd, 'cursor');
        setUpClient(cwd, 'vscode');

        expect(json(cwd, '.mcp.json')).toEqual({ mcpServers: { dunarc: { command: 'npx', args: ['-y', 'dunarc@latest', 'mcp'] } } });
        expect(json(cwd, '.cursor/mcp.json').mcpServers.dunarc).toEqual({ type: 'stdio', command: 'npx', args: ['-y', 'dunarc@latest', 'mcp', '--cwd', '${workspaceFolder}'] });
        expect(json(cwd, '.vscode/mcp.json').servers.dunarc).toEqual({ type: 'stdio', command: 'npx', args: ['-y', 'dunarc@latest', 'mcp'] });
    });

    it('keeps other servers, other settings and the indentation', () => {
        const cwd = folder({ '.vscode/mcp.json': '{\n  "inputs": [],\n  "servers": {\n    "other": { "command": "other" }\n  }\n}\n' });

        setUpClient(cwd, 'vscode');

        const text = readFileSync(join(cwd, '.vscode/mcp.json'), 'utf8');

        expect(Object.keys(JSON.parse(text).servers)).toEqual(['other', 'dunarc']);
        expect(JSON.parse(text).inputs).toEqual([]);
        expect(text).toContain('\n  "inputs"');
        expect(setUpClient(cwd, 'vscode').status).toBe('unchanged');
        expect(readFileSync(join(cwd, '.vscode/mcp.json'), 'utf8')).toBe(text);
    });

    it.each(['{ // mine\n "servers": {} }', '[]', '{ "servers": "no" }'])('leaves a file it cannot rewrite alone: %s', (content) => {
        const cwd = folder({ '.vscode/mcp.json': content });
        const result = setUpClient(cwd, 'vscode');

        expect(result.status).toBe('paste');
        expect(result.text).toContain('"dunarc"');
        expect(readFileSync(join(cwd, '.vscode/mcp.json'), 'utf8')).toBe(content);
    });

    it('gives Codex the lines to paste', () => {
        expect(setUpClient(folder(), 'codex')).toEqual({ client: 'codex', path: '~/.codex/config.toml', status: 'paste', text: '[mcp_servers.dunarc]\ncommand = "npx"\nargs = ["-y", "dunarc@latest", "mcp"]' });
    });
});

describe('guides', () => {
    it('each have examples', () => {
        for (const item of items.filter((candidate) => candidate.name !== 'core')) {
            expect(examplesIn(readRegistryFile('x', item.files.find((file) => file.endsWith('.md'))!)).length, item.name).toBeGreaterThan(0);
        }
    });

    it('have a component for every project-wide setting', () => {
        const types = readRegistryFile('x', 'lib', 'define-config.ts');
        const keys = [...types.slice(types.indexOf('XComponentDefaults = {'), types.indexOf('export type XIconConfig')).matchAll(/^ {4}(\w+)\?:/gm)].map((match) => match[1]!);
        const known = items.map((item) => settingName(item.name));

        expect(keys.filter((key) => !known.includes(key))).toEqual([]);
    });
});

describe('search', () => {
    /** What someone might ask for, and the component that should be among the first three. */
    const requests: [string, string][] = [
        ['date range', 'date-picker'],
        ['pick a time', 'date-picker'],
        ['calendar for booking', 'date-picker'],
        ['upload', 'file-picker'],
        ['drag and drop files', 'file-picker'],
        ['change profile picture', 'avatar-field'],
        ['confirm before delete', 'confirm'],
        ['are you sure dialog', 'confirm'],
        ['hero background', 'dot-grid|line-grid|starfield|stripes|star-swarm|horizon-grid|pulse-grid|hover-grid|flicker-grid|glyph-field'],
        ['stars behind the landing page', 'starfield|star-swarm'],
        ['modal', 'dialog'],
        ['side panel for details', 'drawer'],
        ['slide over', 'drawer'],
        ['toast after saving', 'toast'],
        ['snackbar', 'toast'],
        ['notification bell', 'notifications'],
        ['orders table with filters', 'table'],
        ['sortable data grid', 'table'],
        ['line graph of sales', 'chart'],
        ['donut chart', 'chart'],
        ['headline numbers on a dashboard', 'kpi-tile'],
        ['admin layout with a menu', 'sidebar'],
        ['dark mode switch', 'theme-toggle'],
        ['on off toggle', 'switch'],
        ['dropdown to choose a country', 'country-select'],
        ['multiselect', 'select'],
        ['search as you type suggestions', 'autocomplete'],
        ['phone number', 'phone-input'],
        ['price field', 'money-input'],
        ['verification code', 'otp-input'],
        ['password with rules', 'password'],
        ['sign up form with validation', 'form'],
        ['multi step checkout', 'wizard'],
        ['command palette', 'command'],
        ['onboarding walkthrough', 'tour'],
        ['folder tree', 'tree-view'],
        ['chatbot', 'ai-chat'],
        ['speak instead of typing', 'voice-input'],
        ['show terminal output of a deploy', 'terminal'],
        ['copy code snippet', 'code-block'],
        ['nothing to show yet', 'empty-state|empty-overlay'],
        ['loading placeholder', 'skeleton'],
        ['spinner', 'loaders'],
        ['pagination', 'pagination'],
        ['breadcrumbs', 'breadcrumb'],
        ['right click menu', 'context-menu'],
        ['status of an invoice', 'status-badge'],
        ['numbers that count up', 'number-ticker'],
        ['text typing animation', 'typing-text'],
        ['zoom a product photo', 'image-zoom'],
        ['celebrate with confetti', 'confetti'],
        ['assign a person', 'user-select'],
    ];

    it.each(requests)('finds "%s"', (query, expected) => {
        const found = search(query, 3).map(({ item }) => item.name);

        expect(found.some((name) => expected.split('|').includes(name)), found.join(', ')).toBe(true);
    });
});
