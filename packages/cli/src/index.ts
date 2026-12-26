#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import * as prompts from '@clack/prompts';
import { Command, InvalidArgumentError, Option } from 'commander';
import { version } from '../package.json';
import { NAME, TITLE } from './brand';
import { clientNames, clients, setUpClient, type Client } from './clients';
import { add, changeIndent, diff, init, markMerged, update, type AddResult, type Original } from './commands';
import { createKitProject, createProject, formatProject, isProjectName, kitSource, loadKitDemo, packageManager, templates, type Template } from './create';
import { formatCommand, indentNames, indents, parseIndent, writeIndentSettings, type Indent } from './indent';
import { completePicks, featureList, kitNames, type Kit, type KitPicks } from './kit';
import { publishedFile } from './merge';
import { decodePreset, limits } from './preset';
import { gitIgnored, packages, readConfig, run } from './project';
import { items } from './registry';
import { idChoices, idNames, prefixOf, styleFile, updateCodingStyle, type Ids } from './style';
import { bases, bundledFonts, defaultTheme, densities, iconStyles, isHex, loaders, motions, navIndicators, presets, primaryTexts, styles, themeReveals, type Density, type Preset, type PrimaryText, type Style, type ThemeOptions } from './theme';

type ThemeFlags = Omit<Partial<ThemeOptions>, 'preset'> & { /** A ready look, or a code from the Create page. */ preset?: string } & Extras;
/** Settings for config.ts, not the theme. */
type Extras = { loader?: string; motion?: string; iconStyle?: string; navIndicator?: string; themeReveal?: string };
type Answers = Partial<ThemeOptions> & Extras;

const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

function pixels(name: keyof typeof limits) {
    const [min, max] = limits[name];

    return (value: string): number => {
        const number = Number(value.replace(/px$/, ''));

        if (value.trim() === '' || !Number.isFinite(number) || number < min || number > max) {
            throw new InvalidArgumentError(`Use a number of pixels from ${min} to ${max}.`);
        }

        return number;
    };
}

function colour(value: string): string {
    if (!isHex(value)) {
        throw new InvalidArgumentError('Use a hex colour such as #0a5cff.');
    }

    return value;
}

function font(value: string): string {
    if (!/^[\w -]+$/.test(value)) {
        throw new InvalidArgumentError('Use a plain font name such as Inter.');
    }

    return value;
}

/** Turns an option parser into a prompt validator. Blank keeps the default. */
function validate(parse: (value: string) => unknown) {
    return (value: string | undefined): string | undefined => {
        try {
            if (value) {
                parse(value);
            }

            return undefined;
        } catch (error) {
            return (error as Error).message;
        }
    };
}

async function ask<T>(answer: Promise<T>): Promise<Exclude<T, symbol>> {
    const value = await answer;

    if (prompts.isCancel(value)) {
        prompts.cancel('Cancelled. Nothing was changed.');
        process.exit(0);
    }

    return value as Exclude<T, symbol>;
}

const choices = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

function indent(value: string): Indent {
    const parsed = parseIndent(value);

    if (parsed === undefined) {
        throw new InvalidArgumentError('Use 4, 2 or tabs.');
    }

    return parsed;
}

const indentOption = () => new Option('--indent <4|2|tabs>', 'indentation of the code: 4 spaces, 2 spaces or tabs').argParser(indent);
const idsOption = () => new Option('--ids <kind>', 'Laravel only: keys of new models, in the code style').choices(idChoices);

type StyleFlags = { indent?: Indent; ids?: Ids };

function preset(value: string): string {
    if (!presets.includes(value as Preset) && !decodePreset(value)) {
        throw new InvalidArgumentError(`Use ${presets.join(', ')} or a code from the Create page.`);
    }

    return value;
}

/** The settings both `init` and `create` take. */
function withTheme(command: Command): Command {
    return command
        .option('--preset <name or code>', `${presets.join(', ')}, or a code from the Create page`, preset)
        .addOption(new Option('--style <name>', 'shape of fields, cards and buttons').choices(Object.keys(styles)))
        .addOption(new Option('--base <name>', 'tint of the greys').choices(Object.keys(bases)))
        .option('--primary <hex>', 'brand colour', colour)
        .addOption(new Option('--primary-text <name>', 'text on the brand colour').choices(primaryTexts))
        .option('--chart <hex>', 'colour of charts with one series', colour)
        .option('--font <name>', `system, ${Object.keys(bundledFonts).join(', ')} or any font you load yourself`, font)
        .option('--heading-font <name>', 'another font for headings', font)
        .option('--height <px>', 'input and button height', pixels('height'))
        .option('--radius <px>', 'corner radius', pixels('radius'))
        .addOption(new Option('--density <name>', 'spacing').choices(Object.keys(densities)))
        .addOption(new Option('--loader <name>', 'default button loader').choices(loaders))
        .addOption(new Option('--motion <name>', 'how much components move').choices(motions))
        .addOption(new Option('--icon-style <name>', 'bigger icons with lines only, or a soft fill').choices(iconStyles))
        .addOption(new Option('--nav-indicator <name>', 'how the nav menu ties children to their parent').choices(navIndicators))
        .addOption(new Option('--theme-reveal <name>', 'how the theme toggle brings in the new colours').choices(themeReveals));
}

const set = <T extends object>(values: T): Partial<T> => Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined)) as Partial<T>;

/** A code fills in everything. What you typed yourself wins over it. */
function readTheme({ preset: look, style, base, primary, primaryText, chart, font, headingFont, height, radius, density, loader, motion, iconStyle, navIndicator, themeReveal }: ThemeFlags): Answers {
    const design = look && decodePreset(look);
    const typed = set({ style, base, primary, primaryText, chart, font, headingFont, height, radius, density, loader, motion, iconStyle, navIndicator, themeReveal });

    return { ...(design ? { preset: 'neutral', ...design } : set({ preset: look as Preset | undefined })), ...(style ? styles[style] : {}), ...typed };
}

const complete = (answers: Answers) => ({ ...defaultTheme, ...answers, loader: answers.loader ?? 'dots', motion: answers.motion ?? motions[0], iconStyle: answers.iconStyle ?? iconStyles[0], navIndicator: answers.navIndicator ?? navIndicators[0], themeReveal: answers.themeReveal ?? themeReveals[0], version });

async function askTheme(flags: Answers): Promise<Answers> {
    const answers = { ...flags };

    answers.preset ??= (await ask(prompts.select({ message: 'Starting look', options: choices(presets) }))) as Preset;

    if (!answers.style) {
        answers.style = (await ask(prompts.select({ message: 'Style', options: choices(Object.keys(styles)) }))) as Style;
    }
    answers.primary ??=
        (await ask(
            prompts.text({ message: 'Brand colour (leave blank to keep the preset)', placeholder: '#0a5cff', validate: validate(colour) }),
        )) || undefined;

    if (answers.primary) {
        answers.primaryText ??= (await ask(prompts.select({ message: 'Text on the brand colour (auto picks the easiest to read)', options: choices(primaryTexts) }))) as PrimaryText;
    }

    answers.font ??=
        (await ask(
            prompts.text({
                message: `Font (${Object.values(bundledFonts).join(' and ')} are installed for you)`,
                defaultValue: defaultTheme.font,
                placeholder: defaultTheme.font,
                validate: validate(font),
            }),
        )) || defaultTheme.font;

    for (const [name, message] of [['height', 'Input and button height in px'], ['radius', 'Corner radius in px']] as const) {
        const fallback = String(styles[answers.style][name]);

        answers[name] ??= pixels(name)(
            (await ask(prompts.text({ message, defaultValue: fallback, placeholder: fallback, validate: validate(pixels(name)) }))) ||
                fallback,
        );
    }

    answers.density ??= (await ask(
        prompts.select({ message: 'Spacing', options: choices(Object.keys(densities)) }),
    )) as Density;
    answers.loader ??= await ask(prompts.select({ message: 'Button loader', options: choices(loaders) }));
    answers.motion ??= await ask(prompts.select({ message: 'Motion (subtle is calm and quick, full is livelier, none keeps only short fades)', options: choices(motions) }));
    answers.iconStyle ??= await ask(prompts.select({ message: 'Icon style (duotone adds a soft fill to the bigger icons)', options: choices(iconStyles) }));
    answers.navIndicator ??= await ask(prompts.select({ message: 'Menu lines (how the nav menu ties children to their parent)', options: choices(navIndicators) }));
    answers.themeReveal ??= await ask(prompts.select({ message: 'Theme reveal (how the theme toggle brings in the new colours)', options: choices(themeReveals) }));

    return answers;
}

/** Edited files are merged against the version they came from. */
const original: Original = (source, from) => publishedFile(`${NAME}@${from}`, source);

function reportProtection(paths: string[]): void {
    if (paths.length > 0) {
        prompts.log.info(`Your formatter and linter now skip the components, so updates keep working. Changed: ${paths.join(', ')}`);
    }
}

function report(result: AddResult): void {
    const lists: [string, string[]][] = [
        ['Merged with your edits', result.merged],
        ['Removed, because the library no longer uses them', result.removed],
    ];

    lists.filter(([, paths]) => paths.length > 0).forEach(([title, paths]) => prompts.log.info(`${title}:\n${paths.join('\n')}`));

    result.warnings.forEach((warning) => prompts.log.warn(warning));
}

const clientChoices = clients.map((value) => ({ value, label: clientNames[value] }));

/** Empty when you skip the question. */
const askClients = (message: string): Promise<Client[]> => ask(prompts.multiselect<Client>({ message, options: clientChoices, required: false }));

const mcpQuestion = 'Set up the MCP server for your coding agent? (space picks one, enter alone skips)';

/** The repository a folder sits in, when the folder is not its root. */
function repositoryAbove(cwd: string): string | undefined {
    if (existsSync(join(cwd, '.git'))) {
        return undefined;
    }

    for (let folder = dirname(cwd); folder !== dirname(folder); folder = dirname(folder)) {
        if (existsSync(join(folder, '.git'))) {
            return folder;
        }
    }

    return undefined;
}

function setUpClients(cwd: string, chosen: Client[], allowAdd = false): void {
    const written: string[] = [];

    for (const client of chosen) {
        const { path, status, text } = setUpClient(cwd, client, allowAdd);

        if (status === 'paste') {
            prompts.log.info(`${clientNames[client]}: add this to ${path}`);
            console.log(`\n${text}\n`);
        } else {
            prompts.log.success(`${clientNames[client]}: ${status === 'written' ? `added the MCP server to ${path}` : `${path} already has the MCP server`}`);
            written.push(path);
        }
    }

    const ignored = written.length > 0 ? gitIgnored(cwd, written) : [];

    if (ignored.length > 0) {
        prompts.log.warn(`Git ignores these, so they stay on this computer: ${ignored.join(', ')}. Edit .gitignore to share them.`);
    }

    const above = written.length > 0 ? repositoryAbove(cwd) : undefined;

    if (above) {
        prompts.log.info(`Agents read these files from the folder you open. If you open ${above} instead of this folder, run mcp init there. The server finds this app from there.`);
    }

    if (chosen.length > 0) {
        if (allowAdd) {
            prompts.log.info(`Your agent can add components itself. To stop that, run: npx ${NAME} mcp init again without --allow-add`);
        }

        prompts.log.info('Restart your coding agent, and allow the server if it asks.');
    }
}

type KitFlags = { kit?: string; with?: string[]; billing?: string; dashboardLayout?: string; authLayout?: string; demo?: boolean };

/** A kit's features, choices and demo data, from flags or by asking. Billing named with --billing is on. */
async function askKit(kit: Kit, flags: KitFlags): Promise<{ picks: Omit<KitPicks, 'ids' | 'indent'>; demo: boolean }> {
    const given = { billing: flags.billing, 'dashboard-layout': flags.dashboardLayout, 'auth-layout': flags.authLayout };
    const features = flags.with ?? (interactive && !flags.billing
        ? await ask(prompts.multiselect({
            message: 'Features (space picks one, enter alone skips them all)',
            options: Object.entries(kit.features).map(([value, part]) => ({ value, label: part.label, hint: part.description })),
            required: false,
        }))
        : []);
    const choices: Record<string, string> = {};

    if (flags.billing && !features.includes('billing')) {
        features.push('billing');
    }

    for (const [name, choice] of Object.entries(kit.choices)) {
        const value = given[name as keyof typeof given];

        if (value || (choice.feature && !features.includes(choice.feature))) {
            choices[name] = value ?? choice.default;
            continue;
        }

        choices[name] = interactive
            ? await ask(prompts.select({ message: choice.label, initialValue: choice.default, options: Object.entries(choice.options).map(([option, part]) => ({ value: option, label: part.label, hint: part.description })) }))
            : choice.default;
    }

    const { features: checked, choices: complete } = completePicks(kit, { features, choices });
    const demo = flags.demo ?? (interactive ? await ask(prompts.confirm({ message: 'Add demo data? (sample people, so the app looks alive)', initialValue: false })) : false);

    return { picks: { features: checked, choices: complete }, demo };
}

const program = new Command(NAME).description(`${TITLE}: components you add to your project and own.`).version(version);

withTheme(program.command('create'))
    .description('Start a new Laravel, Vite, Nuxt or Astro project with everything set up, or a working app from a starter kit')
    .argument('[name]', 'name of the project and its folder')
    .option('--laravel', templates.laravel)
    .option('--vite', templates.vite)
    .option('--nuxt', templates.nuxt)
    .option('--astro', templates.astro)
    .option('--all', 'add every component')
    .addOption(new Option('--kit <name>', 'a working Laravel app from a starter kit').choices(kitNames()))
    .option('--with <features>', 'starter kit features, such as teams,webhooks,billing,social,admin, or none', featureList)
    .option('--billing <provider>', 'starter kit payments: stripe or paddle (turns billing on)')
    .option('--dashboard-layout <layout>', 'starter kit dashboard: sidebar or floating')
    .option('--auth-layout <layout>', 'starter kit sign-in pages: split, centered, card or cover')
    .option('--demo', 'starter kit: add sample data')
    .option('--no-demo', 'starter kit: start empty')
    .addOption(indentOption())
    .addOption(idsOption())
    .action(async (given: string | undefined, flags: ThemeFlags & StyleFlags & KitFlags & Partial<Record<Template | 'all', boolean>>) => {
        const wrongName = 'Use small letters, numbers and dashes, such as my-app.';
        const name = given ?? (interactive ? (await ask(prompts.text({ message: 'Project name', placeholder: 'my-app', defaultValue: 'my-app', validate: (value) => (value && !isProjectName(value) ? wrongName : undefined) }))) : 'my-app');

        if (!isProjectName(name)) {
            throw new Error(wrongName);
        }

        const kinds = Object.keys(templates) as Template[];
        const [chosen, another] = kinds.filter((kind) => flags[kind]);
        const kitOnly = flags.with || flags.billing || flags.dashboardLayout || flags.authLayout || flags.demo !== undefined;

        if (flags.kit && chosen && chosen !== 'laravel') {
            throw new Error('Starter kits are Laravel apps, so leave out --' + chosen + '.');
        }

        if (kitOnly && !flags.kit) {
            throw new Error('--with, --billing, --dashboard-layout, --auth-layout and --demo are for starter kits. Add --kit saas.');
        }

        if (another || (!chosen && !flags.kit && !interactive)) {
            throw new Error(`Add one of these: ${kinds.map((kind) => `--${kind}`).join(', ')}, or --kit ${kitNames().join(' or --kit ')}.`);
        }

        const template = flags.kit ? 'laravel' : (chosen ?? ((await ask(prompts.select({ message: 'What are you building with?', options: kinds.map((value) => ({ value, label: templates[value] })) }))) as Template));
        // Laravel asked for by hand can start from a kit.
        const kitName = flags.kit ?? (interactive && template === 'laravel' && !chosen && kitNames().length > 0
            ? await ask(prompts.select({ message: 'Start from', options: [{ value: '', label: 'An empty app' }, ...kitNames().map((value) => ({ value, label: `The ${kitSource(value).kit.title} starter kit`, hint: 'working pages you own' }))] }))
            : '');
        const kit = kitName ? kitSource(kitName).kit : undefined;
        const kitAnswers = kit ? await askKit(kit, flags) : undefined;
        const style = {
            indent: flags.indent ?? (interactive ? await ask(prompts.select({ message: 'Indentation', options: indents.map((value) => ({ value, label: indentNames[value]! })) })) : 4),
            ids: flags.ids ?? (interactive && template === 'laravel' ? await ask(prompts.select({ message: 'IDs for new models', options: idChoices.map((value) => ({ value, label: idNames[value] })) })) : 'increments'),
        };
        const agents = interactive ? await askClients(mcpQuestion) : [];
        const made = kit && kitAnswers ? createKitProject(process.cwd(), name, kitName, { ...kitAnswers.picks, ...style }) : undefined;
        const cwd = made?.cwd ?? createProject(process.cwd(), name, template, run, style);
        const { warnings } = await init(cwd, { ...complete({ ...kit?.theme, ...readTheme(flags) } as Answers), ...style, install: true });
        // Core items, such as the Lucide icon map, are added by name only.
        const names = flags.all ? items.filter((item) => item.category !== 'Core').map((item) => item.name) : (made?.components ?? ['button', 'theme-toggle']);

        warnings.push(...(await add(cwd, names, { install: true, version, replace: () => false })).warnings);

        if (made && kitAnswers?.demo) {
            loadKitDemo(cwd, name);
        }

        formatProject(cwd);
        warnings.forEach((warning) => prompts.log.warn(warning));
        setUpClients(cwd, agents);
        prompts.log.success(`${name} is ready.`);
        prompts.log.info(`Next:\ncd ${name}\n${template === 'laravel' ? 'composer run dev' : `${packageManager()} run dev`}`);

        if (kit && !kitAnswers?.demo) {
            prompts.log.info(`To see it with sample projects, run: php artisan ${prefixOf(name)}:demo:load`);
        } else if (kit) {
            prompts.log.info('Sign in as amara@halcyon.studio with the password "password".');
        }
    });

withTheme(program.command('init'))
    .description('Set up the theme, project defaults and AI guidelines')
    .option('-y, --yes', 'use defaults for anything not set')
    .option('--force', 'set up again, replacing the theme and defaults')
    .option('--no-install', 'skip installing packages')
    .addOption(indentOption())
    .addOption(idsOption())
    .action(async (flags: ThemeFlags & StyleFlags & { install: boolean; yes?: boolean; force?: boolean }) => {
        const theme = readTheme(flags);
        const fresh = interactive && !flags.yes && (flags.force || !readConfig(process.cwd()));
        // A code from the Create page already answers the theme questions.
        const answers = fresh && !decodePreset(flags.preset ?? '') ? await askTheme(theme) : theme;
        const agents = fresh ? await askClients(mcpQuestion) : [];
        const { config, protectedIn, writtenStyles, warnings } = await init(process.cwd(), { ...complete(answers), indent: flags.indent, ids: flags.ids, install: flags.install, force: flags.force });

        reportProtection(protectedIn);

        if (writtenStyles.length > 0) {
            prompts.log.info(`Wrote this project's code style for people and agents, with ${indentNames[config.indent ?? 4]}: ${writtenStyles.join(', ')}. Edit it as you like.`);
        }

        warnings.forEach((warning) => prompts.log.warn(warning));
        setUpClients(process.cwd(), agents);
        prompts.log.success(`${TITLE} is ready. Components go in ${config.components}.`);
        prompts.log.info(`Next: npx ${NAME} add button input`);
    });

program
    .command('add')
    .description('Add components and only what they need')
    .argument('[names...]', 'component names')
    .option('--all', 'add every component')
    .option('--overwrite', 'replace files you have edited')
    .option('--no-install', 'skip installing packages')
    .action(async (names: string[], flags: { all?: boolean; overwrite?: boolean; install: boolean }) => {
        const available = items.filter((item) => item.category !== 'Core');
        let selected = flags.all ? available.map((item) => item.name) : names;

        if (selected.length === 0 && interactive) {
            selected = await ask(
                prompts.multiselect({
                    message: 'Which components?',
                    options: available.map((item) => ({ value: item.name, label: item.name, hint: item.description })),
                }),
            );
        }

        if (selected.length === 0) {
            throw new Error(`Name at least one component, such as: npx ${NAME} add button`);
        }

        const result = await add(process.cwd(), selected, {
            install: flags.install,
            version,
            original,
            replace: (path) =>
                flags.overwrite ||
                (interactive &&
                    ask(prompts.confirm({ message: `${path} differs from the library. Replace it?`, initialValue: false }))),
        });

        report(result);
        prompts.log.success(`Ready: ${selected.join(', ')} (${result.written.length} files written)`);

        if (result.kept.length > 0) {
            prompts.log.warn(`Kept your version of:\n${result.kept.join('\n')}\nUse --overwrite to replace the components you named.`);
        }
    });

program
    .command('update')
    .description('Get the latest version of your components and keep your edits')
    .argument('[names...]', 'component names, or none for everything')
    .option('--overwrite', 'replace edited files that the library also changed')
    .option('--merged', 'record that you merged the changes into these components yourself')
    .option('--no-install', 'skip installing packages')
    .action(async (names: string[], flags: { overwrite?: boolean; merged?: boolean; install: boolean }) => {
        if (flags.merged) {
            if (names.length === 0) {
                throw new Error(`Name the components you merged, such as: npx ${NAME} update button --merged`);
            }

            markMerged(process.cwd(), names, version);
            prompts.log.success(`Recorded: ${names.join(', ')}`);

            return;
        }

        const result = await update(process.cwd(), names, { install: flags.install, version, original, replace: () => flags.overwrite === true });

        report(result);
        reportProtection(result.protectedIn);

        if (result.forgotten.length > 0) {
            prompts.log.info(`No longer tracked, because you deleted them: ${result.forgotten.join(', ')}`);
        }

        prompts.log.success(result.written.length + result.merged.length > 0 ? `Updated ${result.written.length + result.merged.length} files. Review them with git diff.` : 'Nothing to update.');

        if (result.kept.length > 0) {
            prompts.log.warn(`You edited these, so the latest changes need merging by hand:\n${result.kept.join('\n')}\nSee the changes with: npx ${NAME} diff\nOr replace your version with: npx ${NAME} update --overwrite`);
        }
    });

program
    .command('diff')
    .description('Show library changes that your edited files do not have yet')
    .argument('[names...]', 'component names, or none for everything')
    .action((names: string[]) => {
        const differences = diff(process.cwd(), names, original);

        for (const { path, libraryOnly, text } of differences) {
            console.log(`\n${path}\n${libraryOnly ? 'What the library changed:' : 'From your file to the library. Lines with - may be your own edits:'}\n${text}`);
        }

        if (differences.length === 0) {
            prompts.log.success('Nothing is missing.');
        }
    });

program
    .command('list')
    .description('Show every component')
    .action(() => {
        const installed = readConfig(process.cwd())?.installed ?? {};

        for (const category of new Set(items.map((item) => item.category))) {
            if (category === 'Core') {
                continue;
            }

            console.log(`\n${category}`);

            for (const item of items.filter((candidate) => candidate.category === category)) {
                console.log(`  ${installed[item.name] ? '✓' : ' '} ${item.name.padEnd(16)} ${item.description}`);
            }
        }
    });

program
    .command('indent')
    .description('Re-indent the whole project: components, settings and, with a formatter, your own code')
    .argument('<style>', '4, 2 or tabs', indent)
    .action((chosen: Indent) => {
        const cwd = process.cwd();
        const result = changeIndent(cwd, chosen, original);
        const config = readConfig(cwd)!;
        const { changed, manual } = writeIndentSettings(cwd, chosen, { create: true });

        if (updateCodingStyle(cwd, chosen, config)) {
            changed.push(styleFile);
        }

        prompts.log.success(`Re-indented ${result.converted.length} DunarcUI files with ${indentNames[chosen]}.`);

        if (changed.length > 0) {
            prompts.log.info(`Changed: ${changed.join(', ')}`);
        }

        manual.forEach((path) => prompts.log.warn(`Set the indentation in ${path} yourself.`));

        if (result.unknown.length > 0) {
            prompts.log.warn(`You edited these, and their first version could not be downloaded, so the next update asks before replacing them:\n${result.unknown.join('\n')}`);
        }

        const format = formatCommand(packages(cwd));

        if (format) {
            run(cwd, format, 'Your own files could not be re-indented.');
            prompts.log.success('Your own files were re-indented by your formatter. Review everything with git diff.');
        } else {
            prompts.log.info(`This project has no formatter, so your own files keep their indentation. Your editor uses ${indentNames[chosen]} from now on.`);
        }

        if (config.laravel) {
            prompts.log.info('PHP keeps 4 spaces, as PSR-12 and Pint require.');
        }
    });

const mcp = program
    .command('mcp')
    .description('Start the MCP server, so coding agents can find and read the components')
    .option('--cwd <folder>', 'root of the project, when the agent starts the server somewhere else', process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
    .option('--allow-add', 'let the agent add components itself')
    .action(async ({ cwd, allowAdd }: { cwd: string; allowAdd?: boolean }) => {
        // Loaded only here, so other commands start quickly.
        const { serve } = await import('./mcp');

        serve(resolve(cwd), version, { allowAdd });
    });

mcp.command('init')
    .description('Add the MCP server to your coding agent')
    .addOption(new Option('--client <names...>', 'which coding agents').choices(clients))
    .option('--allow-add', 'let the agent add components itself')
    .action(async ({ client }: { client?: Client[] }, command: Command) => {
        // The "mcp" command has this option too, and takes it first.
        const { allowAdd } = command.optsWithGlobals<{ allowAdd?: boolean }>();
        const chosen = client ?? (interactive ? await askClients('Which coding agents? (space picks one)') : undefined);

        if (!chosen) {
            throw new Error(`Name your coding agent, such as: npx ${NAME} mcp init --client claude`);
        }

        setUpClients(process.cwd(), chosen, allowAdd);
    });

program.parseAsync().catch((error: unknown) => {
    prompts.log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});
