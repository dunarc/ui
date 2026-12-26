import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { add, changeIndent, init, sourceOf, update } from './commands';
import { createProject } from './create';
import { convertIndent, detectIndent, reindent, writeIndentSettings } from './indent';
import { readConfig } from './project';
import { readRegistryFile, registryDir } from './registry';
import { styleFile, updateCodingStyle } from './style';
import { defaultTheme } from './theme';

const ts = createRequire(import.meta.url)('typescript') as typeof import('typescript');

const initOptions = { ...defaultTheme, loader: 'ring', install: false, version: '0.0.0' };
const addOptions = { install: false, version: '0.0.0', replace: () => false };

function project(files: Record<string, string> = {}): string {
    const cwd = mkdtempSync(join(tmpdir(), 'dunarc-'));
    const all = {
        'package.json': JSON.stringify({ name: 'shop', dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }),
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

const text = (cwd: string, path: string) => readFileSync(join(cwd, path), 'utf8');

const sample = ['function go(): void {', '    /**', '     * Starts.', '     */', '    if (ready) {', '        start();', '    }', '}', ''].join('\n');

describe('convertIndent', () => {
    it('moves each level, and keeps the space before a doc comment star', () => {
        expect(reindent(sample, 2)).toBe(['function go(): void {', '  /**', '   * Starts.', '   */', '  if (ready) {', '    start();', '  }', '}', ''].join('\n'));
        expect(reindent(sample, 'tabs')).toBe(['function go(): void {', '\t/**', '\t * Starts.', '\t */', '\tif (ready) {', '\t\tstart();', '\t}', '}', ''].join('\n'));
    });

    it('goes back and forth without losing anything', () => {
        expect(convertIndent(convertIndent(reindent(sample, 2), 2, 'tabs'), 'tabs', 4)).toBe(sample);
    });

    it('leaves PHP alone, in files and in guides', () => {
        const php = '<?php\n\nclass A\n{\n    public $b;\n}\n';
        const guide = '```php\nreturn [\n    \'a\' => 1,\n];\n```\n\n```ts\nif (a) {\n    b();\n}\n```\n';

        expect(reindent(php, 2)).toBe(php);
        expect(reindent(guide, 2)).toBe('```php\nreturn [\n    \'a\' => 1,\n];\n```\n\n```ts\nif (a) {\n  b();\n}\n```\n');
    });
});

describe('the library files', () => {
    const files = readdirSync(registryDir, { recursive: true, encoding: 'utf8' }).filter((path) => statSync(join(registryDir, path)).isFile() && /\.(vue|ts|js|css|md|json|astro)$/.test(path));

    it('survive any indentation and come back the same', () => {
        for (const path of files) {
            const content = readFileSync(join(registryDir, path), 'utf8');

            for (const indent of [2, 'tabs'] as const) {
                expect(convertIndent(reindent(content, indent), indent, 4), path).toBe(content);
            }
        }
    });

    it('have no multi-line strings whose leading spaces would change', () => {
        // Whitespace means nothing in a shader, or in a script that runs before the page shows.
        const allowed = ['x/glyph-field/XGlyphField.vue', 'templates/nuxt/nuxt.config.ts'];
        const found: string[] = [];

        for (const path of files.filter((file) => /\.(vue|ts|js)$/.test(file) && !file.includes('.test.') && !allowed.includes(file))) {
            const content = readFileSync(join(registryDir, path), 'utf8');
            const scripts = path.endsWith('.vue') ? [...content.matchAll(/<script[^>]*>([\s\S]*?)<\/script[^>]*>/gi)].map((match) => match[1]!) : [content];

            for (const code of scripts) {
                const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, code);
                const open: ('brace' | 'template')[] = [];
                let kind: import('typescript').SyntaxKind;

                while ((kind = scanner.scan()) !== ts.SyntaxKind.EndOfFileToken) {
                    if (kind === ts.SyntaxKind.OpenBraceToken) {
                        open.push('brace');
                    } else if (kind === ts.SyntaxKind.CloseBraceToken) {
                        if (open.pop() === 'template') {
                            kind = scanner.reScanTemplateToken(false);
                        }
                    }

                    if (kind === ts.SyntaxKind.TemplateHead || kind === ts.SyntaxKind.TemplateMiddle) {
                        open.push('template');
                    }

                    if ([ts.SyntaxKind.NoSubstitutionTemplateLiteral, ts.SyntaxKind.TemplateHead, ts.SyntaxKind.TemplateMiddle, ts.SyntaxKind.TemplateTail].includes(kind) && /\n[ \t]/.test(scanner.getTokenText())) {
                        found.push(path);
                    }
                }
            }

            // In <pre>, the template's own indentation would show.
            if (/<pre\b[^>]*>[^<]*\n/.test(content)) {
                found.push(path);
            }
        }

        expect(found).toEqual([]);
    });
});

describe('a project in 2 spaces', () => {
    it('gets every library file in 2 spaces, and updates find nothing edited', async () => {
        const cwd = project();
        const { config } = await init(cwd, { ...initOptions, indent: 2 });

        await add(cwd, ['button', 'phone-input'], addOptions);

        expect(config.indent).toBe(2);
        expect(text(cwd, 'resources/js/components/x/button/XButton.vue')).toMatch(/^ {2}defineProps</m);
        expect(text(cwd, 'resources/js/components/x/config.ts')).toMatch(/^ {2}app:/m);
        expect(text(cwd, 'resources/css/x/theme.css')).toMatch(/^ {2}--/m);
        // PHP keeps 4 spaces.
        expect(text(cwd, 'app/Rules/PhoneNumber.php')).toMatch(/^ {4}public function/m);
        expect((await update(cwd, [], addOptions)).written).toEqual([]);
    });

    it('merges an update into an edited file', async () => {
        const cwd = project();
        await init(cwd, { ...initOptions, indent: 2 });
        await add(cwd, ['button'], addOptions);

        const path = 'resources/js/components/x/button/XButton.vue';
        const config = readConfig(cwd)!;
        // Pretend the library changed the file since: the project's copy is an older version.
        const older = readRegistryFile(sourceOf(cwd, 'button/XButton.vue')).replace('</template>', '<!-- old -->\n</template>');

        writeFileSync(join(cwd, path), reindent(older.replaceAll('@/components/x', config.importPath), 2));
        config.installed.button!['button/XButton.vue'] = `${(await import('./project')).hash(reindent(older, 2))}@0.0.1`;
        writeFileSync(join(cwd, 'dunarc.config.json'), JSON.stringify(config));

        const mine = text(cwd, path).replace('const props', '// mine\nconst props');
        writeFileSync(join(cwd, path), mine);

        const result = await update(cwd, ['button'], { ...addOptions, original: () => older });

        expect(result.merged).toEqual([path]);
        expect(text(cwd, path)).toContain('// mine');
        expect(text(cwd, path)).not.toContain('<!-- old -->');
        expect(text(cwd, path)).toMatch(/^ {2}defineProps</m);
    });
});

describe('init --force', () => {
    it('keeps the indentation of the files already there', async () => {
        const cwd = project({ '.editorconfig': '[*]\nindent_size = 2\n' });

        await init(cwd, { ...initOptions, indent: 4 });
        const { config, warnings } = await init(cwd, { ...initOptions, indent: 2, force: true });

        expect(config.indent).toBe(4);
        expect(warnings).toContain("This project's components use 4 spaces. To change that, run: npx dunarc indent 2");
    });
});

describe('the indent command', () => {
    it('re-indents the library files, and they still update cleanly', async () => {
        const cwd = project({ '.editorconfig': 'root = true\n\n[*]\nindent_style = space\nindent_size = 4\n\n[*.{yml,yaml}]\nindent_size = 2\n' });
        await init(cwd, initOptions);
        await add(cwd, ['button'], addOptions);

        const result = changeIndent(cwd, 'tabs');

        expect(result.converted).toEqual(expect.arrayContaining(['resources/js/components/x/button/XButton.vue', 'resources/js/components/x/config.ts', 'resources/css/x/theme.css']));
        expect(result.unknown).toEqual([]);
        expect(readConfig(cwd)?.indent).toBe('tabs');
        expect(text(cwd, 'resources/js/components/x/button/XButton.vue')).toMatch(/^\tdefineProps</m);
        expect((await update(cwd, [], addOptions)).written).toEqual([]);

        changeIndent(cwd, 4);
        expect(text(cwd, 'resources/js/components/x/button/XButton.vue')).toBe(readRegistryFile('x', 'button', 'XButton.vue'));
    });

    it('keeps track of edited files through their first version', async () => {
        const cwd = project();
        await init(cwd, initOptions);
        await add(cwd, ['button'], addOptions);

        const path = 'resources/js/components/x/button/XButton.vue';

        writeFileSync(join(cwd, path), text(cwd, path).replace('const props', '// mine\nconst props'));

        const fetched = changeIndent(cwd, 2, (source) => readRegistryFile(source));

        expect(fetched.unknown).toEqual([]);
        expect(text(cwd, path)).toMatch(/^ {2}defineProps</m);
        expect((await update(cwd, ['button'], addOptions)).kept).toEqual([]);

        expect(changeIndent(cwd, 4).unknown).toEqual([path]);
    });
});

describe('indentation settings', () => {
    it('are read from .editorconfig, Prettier or Vite+', () => {
        expect(detectIndent(project({ '.editorconfig': '[*]\nindent_style = tab\n' }))).toBe('tabs');
        expect(detectIndent(project({ '.editorconfig': '[*]\nindent_size = 2\n\n[*.php]\nindent_size = 4\n' }))).toBe(2);
        expect(detectIndent(project({ '.prettierrc': '{ "tabWidth": 2 }' }))).toBe(2);
        expect(detectIndent(project({ 'vite.config.ts': 'export default {\n    fmt: {\n        useTabs: true,\n    },\n};\n' }))).toBe('tabs');
        expect(detectIndent(project())).toBeUndefined();
    });

    it('are written to .editorconfig and the formatter, keeping PHP at 4 spaces', () => {
        const editorconfig = 'root = true\n\n[*]\ncharset = utf-8\nindent_size = 4\nindent_style = space\ninsert_final_newline = true\n\n[*.{yml,yaml}]\nindent_size = 2\n';
        const vite = 'export default defineConfig({\n    fmt: {\n        printWidth: 80,\n        tabWidth: 4,\n        singleQuote: true,\n    },\n});\n';
        const cwd = project({ '.editorconfig': editorconfig, 'vite.config.ts': vite, '.prettierrc': '{\n  "semi": true\n}\n', 'composer.json': '{}' });

        expect(writeIndentSettings(cwd, 2)).toEqual({ changed: ['.editorconfig', '.prettierrc', 'vite.config.ts'], manual: [] });
        expect(text(cwd, '.editorconfig')).toBe('root = true\n\n[*]\ncharset = utf-8\ninsert_final_newline = true\nindent_style = space\nindent_size = 2\n\n[*.{yml,yaml}]\nindent_size = 2\n\n[*.php]\nindent_style = space\nindent_size = 4\n');
        expect(text(cwd, '.prettierrc')).toBe('{\n  "semi": true,\n  "tabWidth": 2,\n  "useTabs": false\n}\n');
        expect(text(cwd, 'vite.config.ts')).toContain('tabWidth: 2,');

        writeIndentSettings(cwd, 'tabs');
        expect(text(cwd, 'vite.config.ts')).toContain('        tabWidth: 4,\n        useTabs: true,\n');
        expect(detectIndent(cwd)).toBe('tabs');

        writeIndentSettings(cwd, 4);
        expect(text(cwd, 'vite.config.ts')).toBe(vite);
        expect(writeIndentSettings(cwd, 4).changed).toEqual([]);
    });

    it('make a new .editorconfig only when asked', () => {
        const cwd = project();

        expect(writeIndentSettings(cwd, 2).changed).toEqual([]);
        expect(writeIndentSettings(cwd, 2, { create: true }).changed).toEqual(['.editorconfig']);
        expect(detectIndent(cwd)).toBe(2);
    });
});

describe('the code style skills', () => {
    const laravelStyle = '.agents/skills/laravel-style';

    it('are written once: coding-style for every file, and laravel-style for PHP', async () => {
        const cwd = project();
        const { writtenStyles } = await init(cwd, { ...initOptions, indent: 2, ids: 'uuid' });
        const skill = text(cwd, styleFile);
        const models = text(cwd, `${laravelStyle}/rules/models.md`);

        expect(writtenStyles).toEqual([styleFile, `${laravelStyle}/SKILL.md`]);
        expect(skill).toContain('**2 spaces**');
        expect(skill).toContain('PHP always uses 4 spaces');
        expect(skill).toContain('PHP has its own skill, laravel-style.');
        expect(skill).toContain('[rules/vue-typescript.md](rules/vue-typescript.md)');
        expect(skill).not.toContain('Form Request');
        expect(text(cwd, '.agents/skills/coding-style/rules/objects.md')).toContain('ids: selected.value,');
        expect(text(cwd, '.agents/skills/coding-style/rules/objects.md')).toContain('...(runs.value ? [actionsColumn] : []),');

        expect(text(cwd, `${laravelStyle}/SKILL.md`)).toContain('[rules/controllers.md](rules/controllers.md)');
        expect(text(cwd, `${laravelStyle}/rules/arrays.md`)).toContain("'url'     => route('projects.bulk'),");
        expect(text(cwd, `${laravelStyle}/rules/arrays.md`)).toContain("$invitation->isUsedBy($user) => 'used',");
        expect(text(cwd, `${laravelStyle}/rules/chains.md`)).toContain("    ->withPivot('role')");
        expect(text(cwd, `${laravelStyle}/rules/chains.md`)).toContain('    ->and($theirs->fresh()->owner_id)->toBe($zainab->id)');
        expect(models).toContain('UUIDv7');
        expect(models).not.toContain('auto-incrementing');
        expect(text(cwd, `${laravelStyle}/rules/commands.md`)).toContain('`shop:orders:close-stale`');
        // Its PHP examples keep 4 spaces.
        expect(text(cwd, `${laravelStyle}/rules/form-requests.md`)).toContain("'status' => [\n    'required',");

        for (const file of ['SKILL.md', 'rules/formatting.md', 'rules/models.md']) {
            expect(text(cwd, `${laravelStyle}/${file}`)).not.toMatch(/\{\{|<!-- \/?(laravel|uuid|increments|phpstan) -->/);
        }

        expect(text(cwd, 'AGENTS.md')).toContain(styleFile);
        expect(text(cwd, 'AGENTS.md')).toContain(`Read \`${laravelStyle}/SKILL.md\` too before writing or reviewing PHP.`);

        writeFileSync(join(cwd, styleFile), `${skill}\nMine.\n`);
        await init(cwd, { ...initOptions, force: true });
        expect(text(cwd, styleFile)).toContain('Mine.');

        expect(updateCodingStyle(cwd, 'tabs', readConfig(cwd)!)).toBe(true);
        expect(text(cwd, styleFile)).toContain('**tabs**');
        expect(text(cwd, styleFile)).toContain('Mine.');
    });

    it('link to the map of a starter kit, and only there', async () => {
        const map = '.agents/skills/coding-style/rules/map.md';
        const plain = project();
        const kit = project({ [map]: '# Where things are\n' });

        await init(plain, initOptions);
        await init(kit, initOptions);

        expect(text(plain, styleFile)).not.toMatch(/map/);
        expect(text(kit, styleFile)).toContain('[rules/map.md](rules/map.md) says where each kind of file lives');
        expect(text(kit, styleFile)).not.toMatch(/<!-- \/?map -->/);
        expect(text(kit, map)).toBe('# Where things are\n');
    });

    it('leave Laravel out of other projects, and find UUIDs already in use', async () => {
        const vue = mkdtempSync(join(tmpdir(), 'dunarc-'));

        mkdirSync(join(vue, 'src'), { recursive: true });
        writeFileSync(join(vue, 'package.json'), JSON.stringify({ dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' } }));
        writeFileSync(join(vue, 'src/style.css'), "@import 'tailwindcss';\n");
        writeFileSync(join(vue, 'vite.config.ts'), "export default { resolve: { alias: { '@': '/src' } } };\n");
        const { writtenStyles } = await init(vue, initOptions);

        expect(writtenStyles).toEqual([styleFile]);
        expect(existsSync(join(vue, laravelStyle))).toBe(false);
        expect(text(vue, styleFile)).not.toMatch(/laravel|PHP/i);
        expect(text(vue, styleFile)).toContain('**4 spaces**');
        expect(text(vue, 'AGENTS.md')).not.toContain('laravel-style');

        const laravel = project({ 'app/Models/Order.php': '<?php\n\nclass Order extends Model\n{\n    use HasUuids;\n}\n' });

        await init(laravel, initOptions);
        expect(text(laravel, `${laravelStyle}/rules/models.md`)).toContain('UUIDv7');
    });
});

describe('Pint', () => {
    it('skips the library PHP files', async () => {
        const cwd = project({ 'pint.json': '{\n    "preset": "laravel"\n}\n' });
        const { protectedIn } = await init(cwd, initOptions);

        expect(protectedIn).toContain('pint.json');
        expect(JSON.parse(text(cwd, 'pint.json')).notPath).toContain('app/Rules/PhoneNumber.php');
    });

    it('gets the code style rules in a new Laravel project', () => {
        const commands: string[][] = [];
        const cwd = createProject(mkdtempSync(join(tmpdir(), 'dunarc-')), 'my-app', 'laravel', (_, command) => commands.push(command));

        expect(JSON.parse(text(cwd, 'pint.json')).rules.ordered_imports.sort_algorithm).toBe('length');
        expect(commands).toContainEqual(['php', 'vendor/bin/pint', '--parallel', '--quiet']);
    });
});

describe('create', () => {
    it('writes the template in the chosen indentation, with an .editorconfig', () => {
        const cwd = createProject(mkdtempSync(join(tmpdir(), 'dunarc-')), 'my-app', 'vite', () => {}, { indent: 2 });

        expect(text(cwd, 'vite.config.ts')).toMatch(/^ {2}plugins/m);
        expect(detectIndent(cwd)).toBe(2);
    });
});
