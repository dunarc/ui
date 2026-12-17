import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { xLoaderVariants } from '../../../registry/x/loaders/variants';
import { add, diff, init, markMerged, update } from './commands';
import { createKitProject, createProject, isProjectName, loadKitDemo, packageManager } from './create';
import { completePicks } from './kit';
import { publishedFile } from './merge';
import { colors, decodePreset, defaultDesign, encodePreset } from './preset';
import { composerCommand, hash, installCommand, packageWarnings, readConfig, remove, write, writeConfig } from './project';
import { items, registryDir } from './registry';
import { brandVars, contrast, defaultTheme, loaders, themeFile } from './theme';

const initOptions = { ...defaultTheme, loader: 'ring', install: false, version: '0.0.0' };
const addOptions = { install: false, version: '0.0.0', replace: () => false };

function project(files: Record<string, string> = {}): string {
    const cwd = mkdtempSync(join(tmpdir(), 'dunarc-'));
    const all = {
        'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }),
        artisan: '',
        'resources/js/app.ts': '',
        'resources/css/app.css': "@import 'tailwindcss';\n\n.mine { color: red; }\n",
        ...files,
    };

    for (const [path, content] of Object.entries(all)) {
        mkdirSync(dirname(join(cwd, path)), { recursive: true });
        writeFileSync(join(cwd, path), content);
    }

    return cwd;
}

const text = (cwd: string, path: string) => readFileSync(join(cwd, path), 'utf8');

describe('registry', () => {
    it('lists every component file exactly once', () => {
        const onDisk = readdirSync(join(registryDir, 'x'), { recursive: true, encoding: 'utf8' })
            .filter((path) => /\.(vue|ts|md)$/.test(path) && !/\.(test|inertia)\.ts$/.test(path) && path !== 'config.ts')
            .sort();

        expect(items.flatMap((item) => item.files).sort()).toEqual(onDisk);
    });

    it('declares everything each component imports', () => {
        for (const item of items) {
            const source = item.files.filter((file) => !file.endsWith('.md')).map((file) => text(registryDir, `x/${file}`)).join('\n');
            const imports = [...source.matchAll(/(?:from |import\(|import )'([^'.][^']*)'/g)].map((match) => match[1]!).filter((name) => name !== 'vue');

            for (const name of imports) {
                const local = name.match(/^@\/components\/x\/([^/]+)/)?.[1];

                if (local) {
                    expect(['lib', 'config', item.name, ...item.requires], `${item.name} imports ${name}`).toContain(local);
                } else {
                    expect(Object.keys(item.dependencies), `${item.name} imports ${name}`).toContain(name.match(/^(?:@[^/]+\/)?[^/]+/)![0]);
                }
            }
        }
    });

    it('gives Inertia projects the Inertia version of the form', async () => {
        for (const inertia of [true, false]) {
            const cwd = project({ 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0', ...(inertia ? { '@inertiajs/vue3': '^3.0.0' } : {}) } }) });

            const { config } = await init(cwd, initOptions);
            await add(cwd, ['form'], addOptions);

            expect(text(cwd, `${config.components}/form/useXForm.ts`).includes("from '@inertiajs/vue3'")).toBe(inertia);
            expect((await update(cwd, [], addOptions)).written).toEqual([]);
        }
    });

    it('offers the loaders that exist', () => {
        expect(loaders).toEqual(xLoaderVariants);
    });
});

describe('theme', () => {
    it.each(['#0a5cff', '#ffd400', '#000000', '#ffffff', '#9e8252', '#981b1e', '#777777'])('keeps %s readable', (primary) => {
        const { light, dark } = brandVars(primary);

        for (const fill of ['primary', 'primary-hover']) {
            expect(contrast(light[fill]!, light['primary-foreground']!)).toBeGreaterThanOrEqual(4.5);
        }

        expect(contrast(light['primary-ink']!, '#ffffff')).toBeGreaterThanOrEqual(4.5);
        expect(contrast(dark['primary-ink']!, '#171717')).toBeGreaterThanOrEqual(4.5);
    });

    it('uses your text colour, and moves the hover colour away from it', () => {
        const [white, black] = (['white', 'black'] as const).map((text) => brandVars('#14a8a0', text).light);

        expect([white!['primary-foreground'], black!['primary-foreground']]).toEqual(['#ffffff', '#000000']);
        expect(contrast(white!['primary-hover']!, '#ffffff')).toBeGreaterThan(contrast('#14a8a0', '#ffffff'));
        expect(themeFile({ ...defaultTheme, preset: 'gold', primaryText: 'black' }).match(/--primary-foreground: #000000/g)).toHaveLength(2);
        expect(themeFile({ ...defaultTheme, primaryText: 'white' })).toBe(themeFile(defaultTheme));
    });

    it('writes the chosen shape, and the font import first', () => {
        const css = themeFile({ ...defaultTheme, height: 40, radius: 8, density: 'compact', font: 'Inter' });

        expect(css.startsWith("@import '@fontsource-variable/inter';")).toBe(true);
        expect(css).toContain('--control-height: 2.5rem;');
        expect(css).toContain('--radius: 0.5rem;');
        expect(css).toContain('--density: 0.75;');
    });

    it('imports a heading font once, and only when it differs', () => {
        const css = themeFile({ ...defaultTheme, font: 'DM Sans', headingFont: 'lora' });

        expect(css.startsWith("@import '@fontsource-variable/dm-sans';\n@import '@fontsource-variable/lora';\n")).toBe(true);
        expect(css).toContain("--heading-family: 'Lora Variable', Lora, ui-serif");
        expect(themeFile({ ...defaultTheme, font: 'inter', headingFont: 'inter' })).not.toContain('--heading-family');
    });

    it('changes nothing for the default style and greys', () => {
        expect(themeFile(defaultTheme)).not.toMatch(/--(field|card-border|button-radius|muted|chart)/);
        expect(themeFile({ ...defaultTheme, style: 'arc', base: 'slate', chart: '#ffd400' })).toMatch(/--muted: hsl\(216 18% 96%\)[^]*--button-radius: 9999px[^]*--chart: #/);
    });
});

describe('preset codes', () => {
    const custom = { ...defaultDesign, primary: '#0a5cff', primaryText: 'black' as const, chart: '#000001', headingFont: 'lora', font: 'inter', radius: 32, height: 72, density: 'compact' as const, loader: 'bounce' as const };

    it('hold a whole design', () => {
        for (const design of [defaultDesign, custom, { ...custom, primary: colors.rose }, { ...custom, chart: undefined }]) {
            expect(decodePreset(encodePreset(design))).toMatchObject(design);
        }

        expect(encodePreset({ ...custom, primary: '#ABC' })).toBe(encodePreset({ ...custom, primary: '#aabbcc' }));
    });

    it('add the motion at the end, and leave it out when it is subtle', () => {
        for (const motion of ['full', 'none'] as const) {
            expect(encodePreset({ ...custom, motion })).toBe(`${encodePreset(custom)}${encodePreset({ ...custom, motion }).at(-1)}`);
            expect(decodePreset(encodePreset({ ...custom, motion }))?.motion).toBe(motion);
            expect(decodePreset(encodePreset({ ...defaultDesign, motion }))?.motion).toBe(motion);
        }

        // Codes saved before motion existed open as subtle.
        expect(decodePreset('aMxWNLGAPntU4121111')?.motion).toBe('subtle');
    });

    it('keep the icon style, menu lines and theme reveal after the colours', () => {
        const extras = { iconStyle: 'duotone', navIndicator: 'hook', themeReveal: 'none', motion: 'full' } as const;

        for (const design of [{ ...custom, ...extras }, { ...defaultDesign, ...extras }, { ...custom, navIndicator: 'dots' as const }, { ...defaultDesign, iconStyle: 'duotone' as const }]) {
            expect(decodePreset(encodePreset(design))).toMatchObject(design);
        }

        // Every pick at its last choice still fits in two letters.
        expect(encodePreset({ ...custom, ...extras }).length - encodePreset(custom).length).toBe(2);
        // Codes from before open with the defaults, and a motion letter keeps its meaning.
        expect(decodePreset('aMxWNLGAPntU4121111')).toMatchObject({ iconStyle: 'line', navIndicator: 'line', themeReveal: 'circle' });
        expect(decodePreset(encodePreset({ ...custom, motion: 'none' }))).toMatchObject({ motion: 'none', iconStyle: 'line', navIndicator: 'line', themeReveal: 'circle' });
        expect(decodePreset(`${encodePreset(custom)}zz`)).toBeUndefined();
    });

    // Codes that people have saved must keep opening the same design.
    it('never change their meaning', () => {
        expect(encodePreset(defaultDesign)).toBe('a5hxZGs5B');
        expect(encodePreset(custom)).toBe('aMxWNLGAPntU4121111');
    });

    it('are refused when wrong', () => {
        const code = encodePreset(custom);

        for (const wrong of ['', 'a', 'gold', 'azzzzzzzz', `${code}1`, code.slice(0, -1), `b${code.slice(1)}`, `${code.slice(0, 4)}0${code.slice(5)}`]) {
            expect(decodePreset(wrong), wrong).toBeUndefined();
        }
    });
});

describe('create', () => {
    it.each([
        ['vite', 'src'],
        ['nuxt', 'app'],
        ['astro', 'src'],
    ] as const)('makes a %s project that init accepts', async (template, source) => {
        const parent = mkdtempSync(join(tmpdir(), 'dunarc-'));
        const commands: string[][] = [];
        const cwd = createProject(parent, 'my-app', template, (_, command) => commands.push(command));

        expect(commands).toEqual([[packageManager(), 'install']]);
        expect(text(cwd, 'package.json')).toContain('"name": "my-app"');
        expect(text(cwd, '.gitignore')).toContain('node_modules');
        expect(await init(cwd, initOptions)).toMatchObject({ warnings: [], config: { components: `${source}/components/x`, importPath: '@/components/x' } });
        expect(() => createProject(parent, 'my-app', template, () => {})).toThrow('already has files');
    });

    it('starts Laravel from its own Vue kit', () => {
        const commands: string[][] = [];
        createProject(mkdtempSync(join(tmpdir(), 'dunarc-')), 'my-app', 'laravel', (_, command) => commands.push(command));

        expect(commands[0]).toEqual(expect.arrayContaining(['composer', 'create-project', 'laravel/vue-starter-kit', 'my-app']));
    });

    it('makes a working app from a starter kit, with only what was picked', () => {
        const commands: string[][] = [];
        const parent = mkdtempSync(join(tmpdir(), 'dunarc-'));
        const { kit } = createKitProject(parent, 'acme', 'saas', completePicks(JSON.parse(text(join(registryDir, '..', 'kits', 'saas'), 'kit.json')), { indent: 2 }), (_, command) => commands.push(command));
        const cwd = join(parent, 'acme');

        expect(kit.name).toBe('saas');
        expect(commands.map((command) => command.slice(0, 3).join(' '))).toEqual([
            'composer install --no-interaction',
            `${packageManager()} install`,
            'php artisan key:generate',
            'php artisan migrate',
            'php artisan storage:link',
            'php artisan wayfinder:generate',
            'php vendor/bin/pint --parallel',
        ]);

        // The demo data is loaded later, once `add` has written the files the kit's code uses.
        const later: string[][] = [];
        loadKitDemo(cwd, 'acme', (_, command) => later.push(command));
        expect(later).toEqual([['php', 'artisan', 'acme:demo:load']]);
        expect(text(cwd, '.env')).toBe(text(cwd, '.env.example'));
        expect(text(cwd, '.env')).not.toContain('STRIPE_KEY');
        expect(text(cwd, 'package.json')).toMatch(/^\{\n {2}"name": "acme"/);
        expect(text(cwd, 'resources/js/layouts/AuthLayout.vue')).toContain('lg:w-[44%]');
        expect(existsSync(join(cwd, 'kit.json'))).toBe(false);
        expect(existsSync(join(cwd, 'database/database.sqlite'))).toBe(true);
        expect(() => createKitProject(parent, 'acme', 'saas', completePicks(kit, {}))).toThrow('already has files');
        expect(() => createKitProject(parent, 'other', 'shop', completePicks(kit, {}))).toThrow('There is no starter kit called "shop".');
    });

    it('uses the package manager that started it', () => {
        expect(['pnpm/10.0.0 npm/?', 'yarn/4.0.0', 'bun/1.2.0', 'npm/11.0.0', ''].map((agent) => packageManager(agent))).toEqual(['pnpm', 'yarn', 'bun', 'npm', 'npm']);
    });

    it('refuses names that are not safe as a folder', () => {
        expect(['my-app', 'shop2', '../x', 'My App', '-x', 'a;b'].map(isProjectName)).toEqual([true, true, false, false, false, false]);
    });
});

describe('init', () => {
    it('sets up a Laravel project without losing existing content', async () => {
        const cwd = project({ 'AGENTS.md': '# Mine\n', 'CLAUDE.md': '# Also mine\n', 'GEMINI.md': '@AGENTS.md\n' });
        await init(cwd, initOptions);

        expect(text(cwd, 'resources/css/app.css')).toBe(
            "@import 'tailwindcss';\n@import './x/base.css';\n@import './x/theme.css';\n\n.mine { color: red; }\n",
        );
        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("loader: { variant: 'ring' }");
        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("motion: 'subtle'");
        expect(text(cwd, 'AGENTS.md')).toContain('# Mine');
        expect(text(cwd, 'CLAUDE.md')).toContain('# Also mine');

        for (const path of ['AGENTS.md', 'CLAUDE.md', '.agents/skills/dunarc-ui/SKILL.md']) {
            expect(text(cwd, path)).toContain('resources/js/components/x');
            expect(text(cwd, path)).not.toContain('{{');
        }

        expect(text(cwd, 'CLAUDE.md')).toContain('.agents/skills/dunarc-ui/SKILL.md');
        expect(text(cwd, 'GEMINI.md')).toBe('@AGENTS.md\n');
        expect(existsSync(join(cwd, '.claude')) || existsSync(join(cwd, '.cursor')) || existsSync(join(cwd, '.github'))).toBe(false);
    });

    it('replaces the separate Claude and Cursor skills of older versions', async () => {
        const cwd = project();
        const old = '.claude/skills/dunarc-ui/SKILL.md';
        await init(cwd, initOptions);

        const config = readConfig(cwd)!;
        const { 'ai/agents': skill, ...core } = config.installed.core!;
        write(cwd, old, text(cwd, '.agents/skills/dunarc-ui/SKILL.md'));
        remove(cwd, '.agents/skills/dunarc-ui/SKILL.md');
        writeConfig(cwd, { ...config, installed: { ...config.installed, core: { ...core, 'ai/claude': skill! } } });

        const { removed, written } = await update(cwd, [], addOptions);

        expect(removed).toEqual([old]);
        expect(written).toEqual(['.agents/skills/dunarc-ui/SKILL.md']);
    });

    it('refuses to run twice, and --force does not duplicate anything', async () => {
        const cwd = project();
        await init(cwd, initOptions);

        await expect(init(cwd, initOptions)).rejects.toThrow('already set up');
        await init(cwd, { ...initOptions, motion: 'full', iconStyle: 'duotone', navIndicator: 'curve', themeReveal: 'fade', force: true });

        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("motion: 'full'");
        expect(text(cwd, 'resources/js/components/x/config.ts')).toMatch(/style: 'duotone'[^]*indicator: 'curve'[^]*themeToggle: \{ reveal: 'fade' \}/);
        expect(text(cwd, 'resources/css/app.css').match(/base\.css/g)).toHaveLength(1);
        expect(text(cwd, 'AGENTS.md').match(/dunarc:start/g)).toHaveLength(1);
    });

    it('matches an existing Components folder', async () => {
        const cwd = project({ 'resources/js/Components/Old.vue': '' });
        await init(cwd, initOptions);
        await add(cwd, ['button'], addOptions);

        expect(text(cwd, 'resources/js/Components/x/button/XButton.vue')).toContain("from '@/Components/x/loaders'");
    });

    it('takes priority over starter-kit colours and fonts', async () => {
        const cwd = project({
            'resources/css/app.css': "@import 'tailwindcss';\n@theme inline {\n    --font-sans: Arial;\n}\n:root {\n    --primary: red;\n}\n",
        });

        expect((await init(cwd, initOptions)).warnings).toHaveLength(1);
        await init(cwd, { ...initOptions, force: true });

        expect(text(cwd, 'resources/css/app.css').match(/--font-sans: var\(--font-family\)/g)).toHaveLength(1);
        expect(text(cwd, 'resources/css/x/theme.css')).toContain(':root:root {');
        expect(text(cwd, 'resources/css/x/base.css')).toContain(':root.dark {');
    });

    it('finds older Nuxt projects, and says which setting is missing', async () => {
        const cwd = mkdtempSync(join(tmpdir(), 'dunarc-'));
        write(cwd, 'package.json', JSON.stringify({ dependencies: { nuxt: '^3.0.0', tailwindcss: '^4.0.0' } }));
        write(cwd, 'assets/main.css', "@import 'tailwindcss';\n");

        expect(await init(cwd, initOptions)).toMatchObject({ config: { components: 'components/x' }, warnings: [expect.stringContaining("path: '~/components/x'")] });
        expect(text(cwd, 'components/x/config.ts')).toContain('linkComponent: NuxtLink,');
    });

    it('stops on Tailwind 3 before writing anything', async () => {
        const cwd = project({ 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^3.4.0' } }) });

        await expect(init(cwd, initOptions)).rejects.toThrow('Tailwind 4');
        expect(existsSync(join(cwd, 'dunarc.config.json'))).toBe(false);
    });
});

describe('links', () => {
    const withPackage = (name?: string) => project({ 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0', ...(name && { [name]: '1.0.0' }) } }) });

    it.each([
        ['@inertiajs/vue3', 'Link'],
        ['vue-router', 'RouterLink'],
    ])('use %s when it is installed', async (name, component) => {
        const cwd = withPackage(name);
        await init(cwd, initOptions);

        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain(`import { ${component} } from '${name}';`);
        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain(`linkComponent: ${component},`);
    });

    it('stay ordinary without a router', async () => {
        const cwd = withPackage();
        await init(cwd, initOptions);

        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("linkComponent: 'a'");
    });
});

describe('formatters and linters', () => {
    it('skip the components, beside the starter kit rule', async () => {
        const cwd = project({
            'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' }, devDependencies: { prettier: '^3.0.0' } }),
            '.prettierignore': 'public/*',
            'vite.config.ts': "a: [\n    'resources/js/components/ui/*',\n    'b',\n],\nc: [\n    'resources/js/components/ui/*'\n]\n",
            'eslint.config.js': "ignores: ['vendor', 'resources/js/components/ui/*'],\n",
        });

        expect((await init(cwd, initOptions)).protectedIn).toEqual(['.prettierignore', 'vite.config.ts', 'eslint.config.js']);
        expect(text(cwd, '.prettierignore')).toBe('public/*\nresources/js/components/x/\nresources/css/x/base.css\n.agents/skills/dunarc-ui/SKILL.md\n');
        expect(text(cwd, 'vite.config.ts')).toBe(
            "a: [\n    'resources/js/components/ui/*',\n    'resources/js/components/x/**',\n    'b',\n],\nc: [\n    'resources/js/components/ui/*',\n    'resources/js/components/x/**'\n]\n",
        );
        expect(text(cwd, 'eslint.config.js')).toBe("ignores: ['vendor', 'resources/js/components/ui/*', 'resources/js/components/x/**'],\n");
        expect((await update(cwd, [], addOptions)).protectedIn).toEqual([]);
    });

    it('are left alone when the project has none', async () => {
        const cwd = project();

        expect((await init(cwd, initOptions)).protectedIn).toEqual([]);
        expect(existsSync(join(cwd, '.prettierignore'))).toBe(false);
    });
});

describe('add', () => {
    it('brings only what a component needs', async () => {
        const cwd = project();
        await init(cwd, initOptions);
        const { added } = await add(cwd, ['button'], addOptions);

        expect(added).toEqual(['loaders', 'button']);
        expect(existsSync(join(cwd, 'resources/js/components/x/input'))).toBe(false);
        expect(Object.keys(readConfig(cwd)!.installed)).toEqual(['core', 'loaders', 'button']);
    });

    it('keeps edited files unless told to replace them', async () => {
        const cwd = project();
        const path = 'resources/js/components/x/button/XButton.vue';
        await init(cwd, initOptions);
        await add(cwd, ['button'], addOptions);
        writeFileSync(join(cwd, path), 'edited');

        expect((await add(cwd, ['input'], { ...addOptions, replace: () => true })).kept).toEqual([]);
        expect(text(cwd, path)).toBe('edited');
        expect((await add(cwd, ['button'], addOptions)).kept).toEqual([path]);
        expect(text(cwd, path)).toBe('edited');
        await add(cwd, ['button'], { ...addOptions, replace: () => true });
        expect(text(cwd, path)).toContain('<script setup');
    });

    it('rejects unknown names without changing the project', async () => {
        const cwd = project();
        await init(cwd, initOptions);

        await expect(add(cwd, ['button', 'nope'], addOptions)).rejects.toThrow('"nope"');
        expect(existsSync(join(cwd, 'resources/js/components/x/button'))).toBe(false);
    });
});

describe('update', () => {
    const folder = 'resources/js/components/x';
    const button = `${folder}/button/XButton.vue`;

    /** A project with the button as version 0.0.1 had it: its first and last lines were different. */
    async function olderProject() {
        const cwd = project();
        await init(cwd, initOptions);
        await add(cwd, ['button'], addOptions);

        const latest = text(cwd, button);
        const old = `<!-- old first line -->\n${latest}`;
        const config = readConfig(cwd)!;
        config.installed.button!['button/XButton.vue'] = `${hash(old)}@0.0.1`;
        writeConfig(cwd, config);
        writeFileSync(join(cwd, button), old);

        return { cwd, old, latest, options: { ...addOptions, original: (source: string, version: string) => (source === 'x/button/XButton.vue' && version === '0.0.1' ? old : undefined) } };
    }

    it('brings untouched files up to date, then has nothing left to do', async () => {
        const { cwd, latest, options } = await olderProject();

        expect((await update(cwd, [], options)).written).toEqual([button]);
        expect(text(cwd, button)).toBe(latest);
        expect(await update(cwd, [], options)).toMatchObject({ written: [], merged: [], kept: [], removed: [], forgotten: [] });
    });

    it('merges its changes into an edited file, now and next time', async () => {
        const { cwd, old, latest, options } = await olderProject();
        writeFileSync(join(cwd, button), `${old}<!-- mine -->\n`);

        expect((await update(cwd, [], options)).merged).toEqual([button]);
        expect(text(cwd, button)).toBe(`${latest}<!-- mine -->\n`);
        expect(await update(cwd, [], { ...options, replace: () => true })).toMatchObject({ written: [], merged: [], kept: [] });
        expect(readConfig(cwd)!.installed.button!['button/XButton.vue']).toBe(`${hash(latest)}@0.0.0`);
    });

    it('keeps an edit to the same lines, shows what is missing, and can be told it was merged', async () => {
        const { cwd, old, options } = await olderProject();
        const mine = old.replace('old first line', 'my first line');
        writeFileSync(join(cwd, button), mine);

        expect((await update(cwd, [], options)).kept).toEqual([button]);
        expect(text(cwd, button)).toBe(mine);
        expect(diff(cwd, ['button'], options.original)).toEqual([{ path: button, libraryOnly: true, text: expect.stringContaining('-<!-- old first line -->') }]);
        expect(diff(cwd, [])).toEqual([{ path: button, libraryOnly: false, text: expect.stringContaining('-<!-- my first line -->') }]);

        markMerged(cwd, ['button'], '0.0.0');
        expect(diff(cwd, [])).toEqual([]);
        expect((await update(cwd, [], options)).kept).toEqual([]);
        expect(text(cwd, button)).toBe(mine);
    });

    it('replaces edited files only when asked, and only where the library has news', async () => {
        const { cwd, latest, options } = await olderProject();
        writeFileSync(join(cwd, button), 'mine');
        writeFileSync(join(cwd, `${folder}/button/button.md`), 'my notes');
        await update(cwd, [], { ...options, replace: () => true });

        expect(text(cwd, button)).toBe(latest);
        expect(text(cwd, `${folder}/button/button.md`)).toBe('my notes');
    });

    it('happens to what a new component needs', async () => {
        const { cwd, latest, options } = await olderProject();
        rmSync(join(cwd, `${folder}/lib/tone.ts`));
        await add(cwd, ['confirm'], options);

        expect(text(cwd, button)).toBe(latest);
        expect(existsSync(join(cwd, `${folder}/lib/tone.ts`))).toBe(true);
    });

    it('never touches your settings', async () => {
        const cwd = project();
        await init(cwd, initOptions);
        writeFileSync(join(cwd, `${folder}/config.ts`), 'mine');
        await update(cwd, [], addOptions);

        expect(text(cwd, `${folder}/config.ts`)).toBe('mine');
    });

    it('respects what you deleted, and cleans up after itself', async () => {
        const cwd = project();
        await init(cwd, initOptions);
        await add(cwd, ['input', 'badge'], addOptions);

        const config = readConfig(cwd)!;
        config.installed.input!['input/old.ts'] = `${hash('old')}@0.0.1`;
        config.installed.input!['input/edited.ts'] = `${hash('old')}@0.0.1`;
        writeConfig(cwd, config);
        writeFileSync(join(cwd, `${folder}/input/old.ts`), 'old');
        writeFileSync(join(cwd, `${folder}/input/edited.ts`), 'mine');
        rmSync(join(cwd, `${folder}/badge`), { recursive: true });
        rmSync(join(cwd, '.agents'), { recursive: true });

        expect(await update(cwd, [], addOptions)).toMatchObject({ forgotten: ['badge'], removed: [`${folder}/input/old.ts`], written: [] });
        expect([`${folder}/badge`, '.agents', `${folder}/input/old.ts`].some((path) => existsSync(join(cwd, path)))).toBe(false);
        expect(text(cwd, `${folder}/input/edited.ts`)).toBe('mine');
    });

    it('rejects components that are not in the project', async () => {
        const cwd = project();
        await init(cwd, initOptions);

        await expect(update(cwd, ['table'], addOptions)).rejects.toThrow('"table" is not in this project');
    });

    it('carries on when the old version cannot be downloaded', () => {
        expect(publishedFile(join(tmpdir(), 'no-such-package.tgz'), 'x/config.ts')).toBeUndefined();
    });
});

describe('Laravel files', () => {
    const rule = 'app/Rules/PhoneNumber.php';

    it('come with the component, and edits to them are kept', async () => {
        const cwd = project();
        await init(cwd, initOptions);
        await add(cwd, ['phone-input'], addOptions);

        expect(text(cwd, rule)).toContain('namespace App\\Rules;');
        expect(readConfig(cwd)!.installed['phone-input']).toHaveProperty([`laravel/${rule}`]);

        writeFileSync(join(cwd, rule), 'edited');
        expect((await add(cwd, ['phone-input'], addOptions)).kept).toEqual([rule]);
    });

    it('stay out of plain Vue projects', async () => {
        const cwd = mkdtempSync(join(tmpdir(), 'dunarc-'));
        mkdirSync(join(cwd, 'src'));
        writeFileSync(join(cwd, 'package.json'), JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }));
        writeFileSync(join(cwd, 'src/style.css'), "@import 'tailwindcss';\n");
        await init(cwd, initOptions);
        await add(cwd, ['phone-input'], addOptions);

        expect(existsSync(join(cwd, 'src/components/x/phone-input/XPhoneInput.vue'))).toBe(true);
        expect(existsSync(join(cwd, 'app'))).toBe(false);
    });

    it('need only the Composer packages that are missing', () => {
        const cwd = project({ 'composer.json': JSON.stringify({ require: { 'a/b': '^1.0' } }) });

        expect(composerCommand(cwd, { 'a/b': '^1.0', 'c/d': '^2.0' })).toEqual(['composer', 'require', 'c/d:^2.0']);
        expect(composerCommand(cwd, { 'a/b': '^1.0' })).toBeUndefined();
    });
});

describe('installCommand', () => {
    it('uses the project package manager and skips what is there', () => {
        const cwd = project({ 'pnpm-lock.yaml': '' });

        expect(installCommand(cwd, { vue: '^3.0.0', clsx: '^2.0.0' })).toEqual(['pnpm', 'add', 'clsx@^2.0.0']);
        expect(installCommand(cwd, { vue: '^3.0.0' })).toBeUndefined();
    });

    it('raises a package that is too old, but never to another major version', () => {
        const cwd = project({ 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', 'reka-ui': '^2.6.1', clsx: '^1.0.0', cva: 'latest' } }) });
        const wanted = { 'reka-ui': '^2.12.0', clsx: '^2.0.0', cva: '^1.0.0' };

        expect(installCommand(cwd, wanted)).toEqual(['npm', 'install', 'reka-ui@^2.12.0']);
        expect(packageWarnings(cwd, wanted)).toEqual([
            'The components need reka-ui ^2.12.0. This project had ^2.6.1.',
            'The components are made for clsx ^2.0.0, and this project has ^1.0.0.',
        ]);
    });
});
