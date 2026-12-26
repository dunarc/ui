import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { items } from './registry';
import { appTitle, applyMarkers, buildKit, withCommandPrefix, completePicks, kitsDir, composerJson, envExample, excluded, featureList, globPattern, kitParts, leftoverMarkers, listFiles, packageJson, readKit, withUuids, writeKit, type Kit, type KitPicks } from './kit';

const kit: Kit = {
    name: 'test',
    title: 'Test kit',
    laravel: '13.11.0',
    components: ['button'],
    exclude: ['vendor/**', 'node_modules', '.env', 'storage/logs/*', '!storage/logs/.gitignore'],
    uuid: ['database/migrations/*.php', 'app/Models/**', '!app/Models/User.php', 'resources/js/types/index.ts'],
    features: {
        teams: { label: 'Teams', files: ['app/Models/Team.php', 'resources/js/pages/teams/**'], routes: ['teams.index'], components: ['avatar'] },
        billing: { label: 'Billing', files: ['app/Billing/**'], components: ['pricing'] },
        social: { label: 'Social sign-in', composer: { 'laravel/socialite': '^5.0' }, env: { GITHUB_CLIENT_ID: '' } },
    },
    choices: {
        billing: {
            label: 'Payments',
            feature: 'billing',
            default: 'stripe',
            options: {
                stripe: { label: 'Stripe', files: ['app/Billing/Stripe.php'], composer: { 'laravel/cashier': '^16.0' }, env: { STRIPE_KEY: '', STRIPE_SECRET: '' } },
                paddle: { label: 'Paddle', overlay: '.kit/paddle', composer: { 'laravel/cashier-paddle': '^2.6' }, env: { PADDLE_CLIENT_SIDE_TOKEN: '' } },
            },
        },
        'auth-layout': {
            label: 'Sign-in layout',
            default: 'split',
            options: {
                split: { label: 'Split', files: ['resources/js/layouts/auth/AuthSplit.vue'], moves: { 'resources/js/layouts/auth/AuthSplit.vue': 'resources/js/layouts/AuthLayout.vue' } },
                card: { label: 'Card', files: ['resources/js/layouts/auth/AuthCard.vue'], moves: { 'resources/js/layouts/auth/AuthCard.vue': 'resources/js/layouts/AuthLayout.vue' } },
            },
        },
    },
};

const files: Record<string, string> = {
    'kit.json': JSON.stringify(kit),
    'composer.json': JSON.stringify({ require: { php: '^8.3', 'laravel/framework': '^13.0', 'laravel/cashier': '^16.0', 'laravel/socialite': '^5.0' }, 'require-dev': { 'pestphp/pest': '^4.0' } }),
    'package.json': JSON.stringify({ private: true, devDependencies: { vite: '^8.0.0' } }),
    '.env.example': 'APP_NAME=Laravel\n\nSTRIPE_KEY=\nSTRIPE_SECRET=\n\nGITHUB_CLIENT_ID=\n',
    '.env': 'SECRET=1\n',
    'app/Models/User.php': '<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Foundation\\Auth\\User as Authenticatable;\n\nclass User extends Authenticatable\n{\n    use HasFactory, Notifiable;\n}\n',
    'app/Models/Team.php': '<?php\n\nnamespace App\\Models;\n\nclass Team extends Model\n{\n}\n',
    'app/Billing/Plans.php': '<?php\n',
    'app/Billing/Stripe.php': '<?php\n',
    '.kit/paddle/app/Billing/Paddle.php': '<?php\n\n// @kit teams\n$team = true;\n// @end\n',
    'routes/web.php': "<?php\n\nRoute::get('/', Home::class);\n\n// @kit teams\nRoute::get('/teams', Teams::class)->name('teams.index');\n// @end\n",
    'resources/js/pages/teams/Index.vue': '<template>\n    <div>Teams</div>\n</template>\n',
    'resources/js/layouts/auth/AuthSplit.vue': '<template>\n    <div class="split"><slot /></div>\n</template>\n',
    'resources/js/layouts/auth/AuthCard.vue': '<template>\n    <div class="card"><slot /></div>\n</template>\n',
    'resources/js/layouts/AuthLayout.vue': '<template>\n    <component :is="preview"><slot /></component>\n</template>\n',
    'resources/js/types/index.ts': 'export type Id = number;\n',
    'database/migrations/0001_create_teams_table.php': "<?php\n\n$table->id();\n$table->foreignIdFor(User::class);\n$table->morphs('owner');\n",
    'storage/logs/laravel.log': 'log',
    'storage/logs/.gitignore': '*\n!.gitignore\n',
    'vendor/autoload.php': '<?php\n',
    'public/favicon.ico': '\0\x01binary',
};

function kitFolder(extra: Record<string, string> = {}): string {
    const folder = mkdtempSync(join(tmpdir(), 'dunarc-kit-'));

    for (const [path, content] of Object.entries({ ...files, ...extra })) {
        mkdirSync(dirname(join(folder, path)), { recursive: true });
        writeFileSync(join(folder, path), content);
    }

    return folder;
}

const picks = (overrides: Partial<KitPicks> = {}): KitPicks => completePicks(kit, overrides);
const build = (overrides: Partial<KitPicks> = {}, extra: Record<string, string> = {}) => buildKit(readKit(kitFolder(extra)), picks(overrides));
const text = (built: ReturnType<typeof build>, path: string): string | undefined => built.files.get(path)?.toString();
const known = new Set(['teams', 'billing', 'social', 'billing:stripe', 'billing:paddle', 'auth-layout:split', 'auth-layout:card']);
const markers = (content: string, on: string[] = []) => applyMarkers(content, (name) => on.includes(name), known);

describe('markers', () => {
    it('keeps a block when its feature is on and drops it when it is off, with the marker lines', () => {
        const content = 'a\n// @kit teams\nb\n// @end\nc';

        expect(markers(content, ['teams'])).toBe('a\nb\nc');
        expect(markers(content)).toBe('a\nc');
    });

    it('reads the comment style of every kind of file', () => {
        const styles = ['// @kit teams', '# @kit teams', '<!-- @kit teams -->', '{{-- @kit teams --}}', '/* @kit teams */'];
        const ends = ['// @end', '# @end', '<!-- @end -->', '{{-- @end --}}', '/* @end */'];

        styles.forEach((start, index) => {
            expect(markers(`a\n    ${start}\n    b\n    ${ends[index]}\nc`)).toBe('a\nc');
            expect(markers(`a\n    ${start}\n    b\n    ${ends[index]}\nc`, ['teams'])).toBe('a\n    b\nc');
        });
    });

    it('turns a condition around with !', () => {
        const content = '// @kit !teams\nalone\n// @end';

        expect(markers(content)).toBe('alone');
        expect(markers(content, ['teams'])).toBe('');
    });

    it('keeps the @else part when the condition is off', () => {
        const content = '// @kit teams\nteam\n// @else\nuser\n// @end';

        expect(markers(content, ['teams'])).toBe('team');
        expect(markers(content)).toBe('user');
    });

    it('tests a choice as choice:option', () => {
        const content = '// @kit billing:paddle\npaddle\n// @end';

        expect(markers(content, ['billing:paddle'])).toBe('paddle');
        expect(markers(content, ['billing:stripe'])).toBe('');
    });

    it('keeps an inner block only when the outer block is kept too', () => {
        const content = '// @kit billing\nbilling\n// @kit teams\nteam billing\n// @else\nuser billing\n// @end\n// @end\nend';

        expect(markers(content, ['billing', 'teams'])).toBe('billing\nteam billing\nend');
        expect(markers(content, ['billing'])).toBe('billing\nuser billing\nend');
        expect(markers(content, ['teams'])).toBe('end');
    });

    it('never leaves two blank lines where a block was', () => {
        expect(markers('a\n\n// @kit teams\nb\n// @end\n\nc')).toBe('a\n\nc');
        expect(markers('a\n\n// @kit teams\nb\n\n// @end\nc')).toBe('a\n\nc');
    });

    it('leaves no blank line just inside a bracket or a tag', () => {
        expect(markers('{\n    // @kit teams\n    b\n    // @end\n\n    c\n}')).toBe('{\n    c\n}');
        expect(markers('{\n    a\n\n    // @kit teams\n    b\n    // @end\n}')).toBe('{\n    a\n}');
        expect(markers('<div>\n    a\n\n    <!-- @kit teams -->\n    <b />\n    <!-- @end -->\n</div>')).toBe('<div>\n    a\n</div>');
    });

    it('keeps blank lines that no block touches', () => {
        const content = 'a\n\n\nb\n{\n\n}';

        expect(markers(content)).toBe(content);
    });

    it('keeps the end of the file', () => {
        expect(markers('a\n// @kit teams\nb\n// @end\n')).toBe('a\n');
    });

    it('refuses a name the kit does not have', () => {
        expect(() => markers('// @kit team\nb\n// @end')).toThrow('file:1: the kit has no feature or choice called "team".');
    });

    it('turns the lines that wait as comments into code, only in the apps that get them', () => {
        const content = "a\n// @kit !teams\n    // + 'blurb' => 'One',\n// @else\n    'blurb' => 'Many',\n// @end\nb";

        expect(markers(content)).toBe("a\n    'blurb' => 'One',\nb");
        expect(markers(content, ['teams'])).toBe("a\n    'blurb' => 'Many',\nb");
        expect(markers('// @kit !teams\n// + one\n// +\n// + two\n// @end')).toBe('one\n\ntwo');
        expect(() => markers("// + 'blurb' => 'One',")).toThrow('goes inside a @kit block.');
    });

    it('refuses a block with no @end, and an @end or @else with no block', () => {
        expect(() => markers('a\n// @kit teams\nb')).toThrow('file:2: this @kit block has no @end.');
        expect(() => markers('a\n// @end')).toThrow('file:2: @end has no @kit before it.');
        expect(() => markers('// @else')).toThrow('@else has no @kit before it.');
        expect(() => markers('// @kit teams\n// @else\n// @else\n// @end')).toThrow('a block has only one @else.');
    });

    it('refuses a marker that shares its line with code', () => {
        expect(() => markers("import Team from './Team'; // @kit teams")).toThrow('a @kit marker goes on a line of its own.');
        expect(() => markers('// @kit teams and more\n// @end')).toThrow('write the marker as @kit <feature>');
        expect(() => markers('// @kit teams\n// @end teams')).toThrow('@end takes nothing after it.');
    });

    it('finds markers that were left behind', () => {
        expect(leftoverMarkers('a\n// @kit teams\nb\n    <!-- @end -->\n@endif\n@else')).toEqual([2, 4]);
    });
});

describe('globs', () => {
    it('matches folders with ** and one level with *', () => {
        expect(globPattern('resources/js/pages/teams/**').test('resources/js/pages/teams/members/Index.vue')).toBe(true);
        expect(globPattern('app/*.php').test('app/Models/User.php')).toBe(false);
        expect(globPattern('**/.DS_Store').test('.DS_Store')).toBe(true);
        expect(globPattern('**/.DS_Store').test('a/b/.DS_Store')).toBe(true);
        expect(globPattern('database/*.sqlite').test('database/database.sqlite')).toBe(true);
    });

    it('excludes a folder by its name, and brings back a file with !', () => {
        const globs = ['vendor', 'storage/logs/*', '!storage/logs/.gitignore'];

        expect(excluded('vendor', globs)).toBe(true);
        expect(excluded('vendor/autoload.php', globs)).toBe(true);
        expect(excluded('storage/logs/laravel.log', globs)).toBe(true);
        expect(excluded('storage/logs/.gitignore', globs)).toBe(false);
        expect(excluded('vendors.php', globs)).toBe(false);
    });

    it('lists files without the excluded ones', () => {
        const listed = listFiles(kitFolder(), kit.exclude);

        expect(listed).toContain('storage/logs/.gitignore');
        expect(listed).not.toContain('storage/logs/laravel.log');
        expect(listed).not.toContain('vendor/autoload.php');
        expect(listed).not.toContain('.env');
    });
});

describe('picks', () => {
    it('fills in the default of every choice', () => {
        expect(completePicks(kit, {})).toEqual({ features: [], choices: { billing: 'stripe', 'auth-layout': 'split' }, ids: 'increments', indent: 4 });
    });

    it('reads a list of features, or none', () => {
        expect(featureList('teams, social,')).toEqual(['teams', 'social']);
        expect(featureList('none')).toEqual([]);
        expect(() => completePicks(kit, { features: featureList('none,teams') })).toThrow('no feature called "none"');
    });

    it('refuses features, choices and options the kit does not have', () => {
        expect(() => completePicks(kit, { features: ['admin'] })).toThrow('The test kit has no feature called "admin". Use teams, billing, social.');
        expect(() => completePicks(kit, { choices: { billing: 'lemon' } })).toThrow('"lemon" is not a choice for payments. Use stripe, paddle.');
        expect(() => completePicks(kit, { choices: { theme: 'dark' } })).toThrow('The test kit has no choice called "theme".');
    });

    it('counts an option only when its feature is on', () => {
        const on = (overrides: Partial<KitPicks>) => kitParts(kit, picks(overrides)).filter((part) => part.on).map((part) => part.name);

        expect(on({})).toEqual(['auth-layout:split']);
        expect(on({ features: ['billing'] })).toEqual(['billing', 'billing:stripe', 'auth-layout:split']);
    });
});

describe('files', () => {
    it('gives back the dot that .gitignore and .npmrc lose in the npm package', () => {
        const source = readKit(kitFolder({ gitignore: '.env\n', npmrc: 'audit=true\n', 'storage/framework/views/gitignore': '*\n' }));

        expect([...source.files.keys()]).toEqual(expect.arrayContaining(['.gitignore', '.npmrc', 'storage/framework/views/.gitignore']));
        expect([...source.files.keys()].filter((path) => /(?:^|\/)(?:gitignore|npmrc)$/.test(path))).toEqual([]);
    });

    it('copies no excluded file, overlay or kit.json', () => {
        const paths = [...build().files.keys()];

        expect(paths).not.toContain('kit.json');
        expect(paths).not.toContain('.env');
        expect(paths).not.toContain('vendor/autoload.php');
        expect(paths.some((path) => path.startsWith('.kit/'))).toBe(false);
    });

    it('drops the files of features that are off', () => {
        const off = build();
        const on = build({ features: ['teams'] });

        expect(off.files.has('app/Models/Team.php')).toBe(false);
        expect(off.files.has('resources/js/pages/teams/Index.vue')).toBe(false);
        expect(on.files.has('app/Models/Team.php')).toBe(true);
        expect(on.files.has('resources/js/pages/teams/Index.vue')).toBe(true);
    });

    it('keeps only the files of the chosen option, and moves them where they go', () => {
        const built = build({ choices: { 'auth-layout': 'card' } });

        expect(built.files.has('resources/js/layouts/auth/AuthCard.vue')).toBe(false);
        expect(built.files.has('resources/js/layouts/auth/AuthSplit.vue')).toBe(false);
        expect(text(built, 'resources/js/layouts/AuthLayout.vue')).toBe('<template>\n    <div class="card"><slot /></div>\n</template>\n');
    });

    it('refuses a move from a file the kit does not have', () => {
        const broken = { ...kit, choices: { ...kit.choices, 'auth-layout': { label: 'Layout', default: 'split', options: { split: { label: 'Split', moves: { 'a.vue': 'b.vue' } } } } } };

        expect(() => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(broken) })), completePicks(broken, {}))).toThrow('kit.json: auth-layout:split moves a.vue, which is not in the kit.');
    });

    it('drops an option when its feature is off, even if it is the chosen one', () => {
        expect(build().files.has('app/Billing/Stripe.php')).toBe(false);
        expect(build({ features: ['billing'] }).files.has('app/Billing/Stripe.php')).toBe(true);
    });

    it('copies an overlay over the app when its option is picked, and applies its markers', () => {
        const built = build({ features: ['billing'], choices: { billing: 'paddle' } });

        expect(built.files.has('app/Billing/Stripe.php')).toBe(false);
        expect(built.files.has('app/Billing/Plans.php')).toBe(true);
        expect(text(built, 'app/Billing/Paddle.php')).toBe('<?php\n');
        expect(build({ features: ['billing'] }).files.has('app/Billing/Paddle.php')).toBe(false);
    });

    it('lets an overlay replace a file of the app', () => {
        const built = build({ features: ['billing'], choices: { billing: 'paddle' } }, { '.kit/paddle/app/Billing/Plans.php': '<?php\n\n// Paddle plans\n' });

        expect(text(built, 'app/Billing/Plans.php')).toBe('<?php\n\n// Paddle plans\n');
    });

    it('applies the markers in every file', () => {
        expect(text(build(), 'routes/web.php')).toBe("<?php\n\nRoute::get('/', Home::class);\n");
        expect(text(build({ features: ['teams'] }), 'routes/web.php')).toContain("->name('teams.index');");
    });

    it('copies binary files unchanged', () => {
        expect(build().files.get('public/favicon.ico')).toEqual(Buffer.from('\0\x01binary'));
    });

    it('refuses a glob that matches no file', () => {
        const broken = { ...kit, features: { ...kit.features, teams: { label: 'Teams', files: ['app/Models/Missing.php'] } } };

        expect(() => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(broken) })), picks())).toThrow('kit.json: "app/Models/Missing.php" of teams matches no file.');
    });

    it('refuses a file that belongs to two parts', () => {
        const broken = { ...kit, features: { ...kit.features, social: { label: 'Social', files: ['app/Models/Team.php'] } } };

        expect(() => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(broken) })), picks())).toThrow('kit.json: app/Models/Team.php belongs to both teams and social.');
    });

    it('keeps a file that needs two features only when both are picked', () => {
        const both: Kit = { ...kit, features: { ...kit.features, teams: { ...kit.features.teams!, with: { billing: { files: ['app/Models/Team.php'] } } } } };
        const has = (features: string[]) => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(both) })), picks({ features })).files.has('app/Models/Team.php');

        expect(has(['teams'])).toBe(false);
        expect(has(['billing'])).toBe(false);
        expect(has(['teams', 'billing'])).toBe(true);
    });

    it('refuses files with a feature the kit does not have', () => {
        const broken: Kit = { ...kit, features: { ...kit.features, teams: { ...kit.features.teams!, with: { chat: { files: ['app/Models/Team.php'] } } } } };

        expect(() => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(broken) })), picks())).toThrow('kit.json: teams has files with "chat", which is not a feature.');
    });

    it('lets an option own files inside the folders of its feature', () => {
        const built = build({ features: ['billing'], choices: { billing: 'paddle' } });

        expect(built.files.has('app/Billing/Plans.php')).toBe(true);
        expect(built.files.has('app/Billing/Stripe.php')).toBe(false);
    });

    it('lets options of one choice share a file, kept while any of them is picked', () => {
        const billing = kit.choices.billing!;
        const shared: Kit = {
            ...kit,
            choices: {
                ...kit.choices,
                billing: {
                    ...billing,
                    options: {
                        ...billing.options,
                        paddle: { ...billing.options.paddle!, files: ['app/Billing/Overlay.php'] },
                        lemon: { label: 'Lemon Squeezy', files: ['app/Billing/Overlay.php'] },
                    },
                },
            },
        };
        const source = readKit(kitFolder({ 'kit.json': JSON.stringify(shared), 'app/Billing/Overlay.php': '<?php\n' }));
        const has = (provider: string) => buildKit(source, completePicks(shared, { features: ['billing'], choices: { billing: provider } })).files.has('app/Billing/Overlay.php');

        expect(has('paddle')).toBe(true);
        expect(has('lemon')).toBe(true);
        expect(has('stripe')).toBe(false);
    });

    it('refuses a file shared by options of different choices', () => {
        const billing = kit.choices.billing!;
        const layout = kit.choices['auth-layout']!;
        const broken = {
            ...kit,
            choices: {
                ...kit.choices,
                billing: { ...billing, options: { ...billing.options, paddle: { ...billing.options.paddle!, files: ['app/Models/User.php'] } } },
                'auth-layout': { ...layout, options: { ...layout.options, card: { ...layout.options.card!, files: ['app/Models/User.php'] } } },
            },
        };

        expect(() => buildKit(readKit(kitFolder({ 'kit.json': JSON.stringify(broken) })), picks())).toThrow('kit.json: app/Models/User.php belongs to both billing:paddle and auth-layout:card.');
    });

    it('says which file has a broken marker', () => {
        expect(() => build({}, { 'routes/broken.php': '<?php\n// @kit admin\n// @end\n' })).toThrow('routes/broken.php:2: the kit has no feature or choice called "admin".');
    });

    it('lists the components of the kit and of every part that is in', () => {
        expect(build().components).toEqual(['button']);
        expect(build({ features: ['teams', 'billing'] }).components).toEqual(['button', 'avatar', 'pricing']);
    });

    it('writes binary and text files', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'dunarc-app-'));

        writeKit(cwd, build());

        expect(readFileSync(join(cwd, 'public/favicon.ico'))).toEqual(Buffer.from('\0\x01binary'));
        expect(readFileSync(join(cwd, 'storage/logs/.gitignore'), 'utf8')).toBe('*\n!.gitignore\n');
    });
});

describe('packages', () => {
    it('removes the Composer packages of parts that are out, and adds those of parts that are in', () => {
        const json = (overrides: Partial<KitPicks>) => JSON.parse(composerJson(files['composer.json']!, kitParts(kit, picks(overrides)))) as { require: Record<string, string> };

        expect(Object.keys(json({}).require)).toEqual(['php', 'laravel/framework']);
        expect(Object.keys(json({ features: ['billing', 'social'] }).require)).toEqual(['php', 'laravel/cashier', 'laravel/framework', 'laravel/socialite']);
        expect(json({ features: ['billing'], choices: { billing: 'paddle' } }).require).toEqual({ php: '^8.3', 'laravel/cashier-paddle': '^2.6', 'laravel/framework': '^13.0' });
    });

    it('writes composer.json with 4 spaces whatever the indentation', () => {
        expect(text(build({ indent: 2 }), 'composer.json')).toMatch(/^\{\n {4}"require"/);
    });

    it('names the app in package.json and writes it in the chosen indentation', () => {
        const parts = kitParts(kit, picks());

        expect(packageJson(files['package.json']!, parts, 'my-app', 2)).toBe('{\n  "name": "my-app",\n  "private": true,\n  "devDependencies": {\n    "vite": "^8.0.0"\n  }\n}\n');
    });

    it('moves the npm packages of a part in and out', () => {
        const npmKit = { ...kit, features: { ...kit.features, teams: { label: 'Teams', npm: { sortablejs: '^1.15.0' } } } };
        const json = (features: string[]) => packageJson(files['package.json']!, kitParts(npmKit, completePicks(npmKit, { features })), undefined, 4);

        expect(json(['teams'])).toContain('"sortablejs": "^1.15.0"');
        expect(json([])).not.toContain('sortablejs');
    });
});

describe('env keys', () => {
    it('removes the keys of parts that are out, without leaving two blank lines', () => {
        expect(envExample(files['.env.example']!, kitParts(kit, picks()))).toBe('APP_NAME=Laravel\n\n');
        expect(envExample(files['.env.example']!, kitParts(kit, picks({ features: ['social'] })))).toBe('APP_NAME=Laravel\n\nGITHUB_CLIENT_ID=\n');
    });

    it('adds the missing keys of parts that are in, in a group of their own', () => {
        const env = envExample(files['.env.example']!, kitParts(kit, picks({ features: ['billing'], choices: { billing: 'paddle' } })));

        expect(env).toBe('APP_NAME=Laravel\n\nPADDLE_CLIENT_SIDE_TOKEN=\n');
    });
});

describe('UUIDs', () => {
    it('changes the keys in migrations', () => {
        expect(withUuids('database/migrations/0001_create_teams_table.php', files['database/migrations/0001_create_teams_table.php']!)).toBe(
            "<?php\n\n$table->uuid('id')->primary();\n$table->foreignIdFor(User::class);\n$table->uuidMorphs('owner');\n",
        );
        expect(withUuids('database/migrations/x.php', '$table->nullableMorphs(\'subject\');')).toBe("$table->nullableUuidMorphs('subject');");
    });

    it('adds HasUuids to the traits a model already uses', () => {
        expect(withUuids('app/Models/User.php', files['app/Models/User.php']!)).toBe(
            '<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Foundation\\Auth\\User as Authenticatable;\nuse Illuminate\\Database\\Eloquent\\Concerns\\HasUuids;\n\nclass User extends Authenticatable\n{\n    use HasFactory, HasUuids, Notifiable;\n}\n',
        );
    });

    it('adds a trait line to a model with none', () => {
        expect(withUuids('app/Models/Team.php', files['app/Models/Team.php']!)).toBe(
            '<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Concerns\\HasUuids;\n\nclass Team extends Model\n{\n    use HasUuids;\n\n}\n',
        );
    });

    it('leaves a model that already has UUIDs, and files that are not classes', () => {
        const model = '<?php\n\nclass A\n{\n    use HasUuids;\n}\n';

        expect(withUuids('app/Models/A.php', model)).toBe(model);
        expect(withUuids('app/Models/Scope.php', '<?php\n\nenum Status: string\n{\n}\n')).toBe('<?php\n\nenum Status: string\n{\n}\n');
    });

    it('makes the Id type a string', () => {
        expect(withUuids('resources/js/types/index.ts', 'export type Id = number;\n')).toBe('export type Id = string;\n');
    });

    it('changes only the files kit.json lists', () => {
        const built = build({ ids: 'uuid', features: ['teams'] });

        expect(text(built, 'app/Models/Team.php')).toContain('use HasUuids;');
        expect(text(built, 'resources/js/types/index.ts')).toBe('export type Id = string;\n');
        expect(text(build({ features: ['teams'] }), 'app/Models/Team.php')).not.toContain('HasUuids');
        // Users stay as Laravel makes them.
        expect(text(built, 'app/Models/User.php')).not.toContain('HasUuids');
    });
});

describe('indentation', () => {
    it('re-indents the code, but not PHP, YAML or composer.json', () => {
        const built = build({ indent: 2 }, { 'resources/js/app.ts': 'if (a) {\n    b();\n}\n', 'config/app.php': '<?php\n\nreturn [\n    \'a\' => 1,\n];\n', '.github/ci.yml': 'a:\n  b: 1\n' });

        expect(text(built, 'resources/js/app.ts')).toBe('if (a) {\n  b();\n}\n');
        expect(text(built, 'config/app.php')).toBe("<?php\n\nreturn [\n    'a' => 1,\n];\n");
        expect(text(built, '.github/ci.yml')).toBe('a:\n  b: 1\n');
        expect(text(build({ indent: 'tabs' }), 'resources/js/pages/teams/Index.vue')).toBeUndefined();
        expect(text(build({ indent: 'tabs', features: ['teams'] }), 'resources/js/pages/teams/Index.vue')).toBe('<template>\n\t<div>Teams</div>\n</template>\n');
    });
});

describe('app name', () => {
    it('makes a name for people from the folder name', () => {
        expect(appTitle('acme-crm')).toBe('Acme Crm');
        expect(appTitle('acme_crm')).toBe('Acme Crm');
        expect(appTitle('Acme CRM')).toBe('Acme CRM');
        expect(appTitle('projects/halcyon')).toBe('Halcyon');
    });
});

describe('command names', () => {
    it('starts the kit\'s commands with the name of the app', () => {
        expect(withCommandPrefix("#[Signature('app:demo:load {--force}')]", 'acme-crm')).toBe("#[Signature('acme-crm:demo:load {--force}')]");
        expect(withCommandPrefix('Run `php artisan app:demo:load`.', 'Acme CRM')).toBe('Run `php artisan acme-crm:demo:load`.');
    });

    it('leaves other uses of "app:" alone', () => {
        const content = "config('app.name'); 'app:cache'; Route::get('my-app:x:y'); 'webapp:a:b'";

        expect(withCommandPrefix(content, 'acme')).toBe(content);
    });

    it('renames them when the app is made', () => {
        const built = buildKit(readKit(kitFolder({ 'app/Console/Commands/Load.php': "<?php\n\n#[Signature('app:demo:load')]\n" })), picks(), 'acme');

        expect(built.files.get('app/Console/Commands/Load.php')?.toString()).toBe("<?php\n\n#[Signature('acme:demo:load')]\n");
    });
});

describe('the saas kit', () => {
    const folder = join(kitsDir, 'saas');
    const source = readKit(folder);
    const { kit: saas } = source;
    const features = Object.keys(saas.features);
    const subsets = features.reduce<string[][]>((all, feature) => [...all, ...all.map((subset) => [...subset, feature])], [[]]);
    const dashboards = Object.keys(saas.choices['dashboard-layout']!.options);
    const variants = subsets.flatMap((chosen) =>
        Object.keys(saas.choices.billing!.options).flatMap((billing) =>
            // The two layouts never touch the same files, so each sign-in layout is built with one dashboard, turn by turn.
            Object.keys(saas.choices['auth-layout']!.options).flatMap((layout, index) =>
                (['increments', 'uuid'] as const).map((ids) =>
                    completePicks(saas, { features: chosen, choices: { billing, 'auth-layout': layout, 'dashboard-layout': dashboards[index % 2]! }, ids }),
                ),
            ),
        ),
    );

    it('copies only files that Git keeps', () => {
        const kept = new Set(
            execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '.'], { cwd: folder, encoding: 'utf8' })
                .split('\n')
                .filter(Boolean),
        );

        expect([...source.files.keys()].filter((path) => !kept.has(path))).toEqual([]);
    });

    it('builds every combination of features, payments, layouts and IDs with no marker left', () => {
        expect(variants.length).toBe(subsets.length * 2 * 4 * 2);

        for (const variant of variants) {
            const built = buildKit(source, variant, 'acme');
            const leftovers = [...built.files].flatMap(([path, content]) => (typeof content === 'string' ? leftoverMarkers(content).map((line) => `${path}:${line}`) : []));

            expect(leftovers, JSON.stringify(variant)).toEqual([]);
            expect(built.files.has('resources/js/layouts/AuthLayout.vue')).toBe(true);
            expect(built.files.has('resources/js/layouts/AppLayout.vue')).toBe(true);
            expect([...built.files.keys()].filter((path) => /^resources\/js\/(?:layouts\/(?:auth|app)|pages\/overview|components\/page|lib\/preview)/.test(path))).toEqual([]);
            // Nothing in the app reads the kit's own preview setting.
            expect([...built.files].filter(([, content]) => typeof content === 'string' && content.includes('lib/preview')).map(([path]) => path)).toEqual([]);
        }
        // Hundreds of builds, which slow down while every test file runs at once.
    }, 120_000);

    it('gives each app the packages and env keys of what was picked, and none of the rest', () => {
        for (const variant of variants.filter((picks) => picks.ids === 'increments' && picks.choices['auth-layout'] === 'split')) {
            const built = buildKit(source, variant, 'acme');
            const { require } = JSON.parse(built.files.get('composer.json') as string) as { require: Record<string, string> };
            const env = built.files.get('.env.example') as string;
            const parts = kitParts(saas, variant);
            const used = new Set(parts.filter(({ on }) => on).flatMap(({ part }) => [...Object.keys(part.composer ?? {}), ...Object.keys(part.env ?? {})]));

            for (const { part, on } of parts) {
                for (const name of Object.keys(part.composer ?? {})) {
                    expect(name in require, `${name} in ${JSON.stringify(variant)}`).toBe(on || used.has(name));
                }

                for (const key of Object.keys(part.env ?? {})) {
                    expect(new RegExp(`^${key}=`, 'm').test(env), `${key} in ${JSON.stringify(variant)}`).toBe(on || used.has(key));
                }
            }
        }
        // Dozens of builds, as above.
    }, 120_000);

    it('leaves the library\'s own files to init and add', () => {
        const library = new Set(items.flatMap((item) => item.laravel?.files ?? []));
        const own = [...source.files.keys()].filter((path) => library.has(path) || /^resources\/(?:js\/components|css)\/x\//.test(path) || path === 'dunarc.config.json');

        expect(own).toEqual([]);
    });

    it('names the demo command after the app', () => {
        const built = buildKit(source, completePicks(saas, {}), 'acme-crm');

        expect(built.files.get('app/Console/Commands/LoadDemoDataCommand.php')).toContain("#[Signature('acme-crm:demo:load");
    });

    it('gives the app its own name', () => {
        const built = buildKit(source, completePicks(saas, {}), 'acme-crm');

        expect(built.files.get('.env.example')?.toString()).toMatch(/^APP_NAME="Acme Crm"$/m);
        expect(built.files.get('README.md')).toMatch(/^# Acme Crm\n/);
    });

    it('writes a README about what was picked, with the app\'s own commands', () => {
        const readme = (picks: Parameters<typeof completePicks>[1]) => buildKit(source, completePicks(saas, picks), 'acme').files.get('README.md') as string;
        const plain = readme({});
        const stripe = readme({ features: ['billing'] });
        const paddle = readme({ features: ['billing', 'admin'], choices: { billing: 'paddle' }, indent: 2 });

        expect(plain).toContain('php artisan acme:demo:load');
        expect(plain).not.toMatch(/Stripe|Paddle|Webhooks|Owner admin|GitHub sign-in/);
        expect(stripe).toContain('stripe listen --forward-to');
        expect(stripe).not.toMatch(/Paddle|Owner admin/);
        expect(paddle).toContain('`adjustment.created` and `adjustment.updated`');
        expect(paddle).toContain('php artisan acme:admin:add');
        expect(paddle).toContain('\n    BILLING_PRO_MONTHLY=pri_...');
        expect(paddle).not.toMatch(/Stripe|\*\*Teams\*\*/);
    });

    describe('the map in the code style skill', () => {
        const mapFile = '.agents/skills/coding-style/rules/map.md';
        const apps = variants.filter((picks) => picks.ids === 'increments' && ['split', 'centered'].includes(picks.choices['auth-layout']!)).map((picks) => ({ picks: JSON.stringify(picks), files: buildKit(source, picks, 'acme').files }));
        const pathsIn = (map: string): string[] => [...map.matchAll(/`((?:app|bootstrap|config|database|resources|routes|tests)(?:\/[\w.-]+)*)`/g)].map((match) => match[1]!);
        // Written after the kit is copied: by init and add, and by Wayfinder.
        const written = /^(?:resources\/js\/components\/x|resources\/css\/x|resources\/js\/routes|resources\/js\/actions)(?:\/|$)|^app\/Rules$/;

        it('names only files and folders the app has', () => {
            for (const { picks, files } of apps) {
                const paths = [...files.keys()];
                const missing = pathsIn(files.get(mapFile) as string).filter((path) => !written.test(path) && !paths.some((file) => file === path || file.startsWith(`${path}/`)));

                expect(missing, picks).toEqual([]);
            }
        });

        it('has a place for every file of the app\'s code', () => {
            for (const { picks, files } of apps) {
                const named = pathsIn(files.get(mapFile) as string);
                const code = [...files.keys()].filter((path) => /^(?:app|resources\/js|resources\/css|routes)\//.test(path));
                const lost = code.filter((path) => !named.some((place) => path === place || path.startsWith(`${place}/`)));

                expect(lost, picks).toEqual([]);
            }
        });

        it('says nothing about features that were not picked', () => {
            const map = (picks: Parameters<typeof completePicks>[1]) => buildKit(source, completePicks(saas, picks), 'acme').files.get(mapFile) as string;

            expect(map({})).not.toMatch(/team|billing|payment|webhook|admin|Google/i);
            expect(map({})).toContain('php artisan acme:demo:load');
            expect(map({})).not.toMatch(/\n{3}/);
            expect(map({ features: ['teams', 'billing'] })).toContain('`manage-billing`');
        });
    });
});
