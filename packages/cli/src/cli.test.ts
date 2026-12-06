import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { xLoaderVariants } from '../../../registry/x/loaders/variants';
import { add, init } from './commands';
import { composerCommand, installCommand, readConfig } from './project';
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
            .filter((path) => /\.(vue|ts|md)$/.test(path) && !path.endsWith('.test.ts') && path !== 'config.ts')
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

    it('writes the chosen shape, and the font import first', () => {
        const css = themeFile({ ...defaultTheme, height: 40, radius: 8, density: 'compact', font: 'Inter' });

        expect(css.startsWith("@import '@fontsource-variable/inter';")).toBe(true);
        expect(css).toContain('--control-height: 2.5rem;');
        expect(css).toContain('--radius: 0.5rem;');
        expect(css).toContain('--density: 0.75;');
    });
});

describe('init', () => {
    it('sets up a Laravel project without losing existing content', async () => {
        const cwd = project({ 'AGENTS.md': '# Mine\n', 'CLAUDE.md': '# Also mine\n' });
        await init(cwd, initOptions);

        expect(text(cwd, 'resources/css/app.css')).toBe(
            "@import 'tailwindcss';\n@import './x/base.css';\n@import './x/theme.css';\n\n.mine { color: red; }\n",
        );
        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("loader: 'ring'");
        expect(text(cwd, 'AGENTS.md')).toContain('# Mine');
        expect(text(cwd, 'CLAUDE.md')).toContain('# Also mine');

        for (const path of ['AGENTS.md', '.claude/skills/dunarc-ui/SKILL.md', '.cursor/skills/dunarc-ui/SKILL.md']) {
            expect(text(cwd, path)).toContain('resources/js/components/x');
            expect(text(cwd, path)).not.toContain('{{');
        }
    });

    it('refuses to run twice, and --force does not duplicate anything', async () => {
        const cwd = project();
        await init(cwd, initOptions);

        await expect(init(cwd, initOptions)).rejects.toThrow('already set up');
        await init(cwd, { ...initOptions, force: true });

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

    it('stops on Tailwind 3 before writing anything', async () => {
        const cwd = project({ 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^3.4.0' } }) });

        await expect(init(cwd, initOptions)).rejects.toThrow('Tailwind 4');
        expect(existsSync(join(cwd, 'dunarc.json'))).toBe(false);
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
        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain(`link: ${component} as`);
    });

    it('stay ordinary without a router', async () => {
        const cwd = withPackage();
        await init(cwd, initOptions);

        expect(text(cwd, 'resources/js/components/x/config.ts')).toContain("link: 'a' as");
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
});
