#!/usr/bin/env node
import * as prompts from '@clack/prompts';
import { Command, InvalidArgumentError, Option } from 'commander';
import { version } from '../package.json';
import { NAME, TITLE } from './brand';
import { add, diff, init, markMerged, update, type AddResult, type Original } from './commands';
import { publishedFile } from './merge';
import { readConfig } from './project';
import { items } from './registry';
import { bundledFonts, defaultTheme, densities, isHex, loaders, presets, type Density, type Preset, type ThemeOptions } from './theme';

type InitFlags = Partial<ThemeOptions> & { loader?: string; install: boolean; yes?: boolean; force?: boolean };

const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const limits = { height: [28, 72], radius: [0, 32] } as const;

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

async function askTheme(flags: InitFlags): Promise<InitFlags> {
    const answers = { ...flags };

    answers.preset ??= (await ask(prompts.select({ message: 'Starting look', options: choices(presets) }))) as Preset;
    answers.primary ??=
        (await ask(
            prompts.text({ message: 'Brand colour (leave blank to keep the preset)', placeholder: '#0a5cff', validate: validate(colour) }),
        )) || undefined;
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
        const fallback = String(defaultTheme[name]);

        answers[name] ??= pixels(name)(
            (await ask(prompts.text({ message, defaultValue: fallback, placeholder: fallback, validate: validate(pixels(name)) }))) ||
                fallback,
        );
    }

    answers.density ??= (await ask(
        prompts.select({ message: 'Spacing', options: choices(Object.keys(densities)) }),
    )) as Density;
    answers.loader ??= await ask(prompts.select({ message: 'Button loader', options: choices(loaders) }));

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

    if (result.settings.length > 0) {
        prompts.log.info(`Added to config.ts: ${result.settings.join(', ')}`);
    }

    result.warnings.forEach((warning) => prompts.log.warn(warning));
}

const program = new Command(NAME).description(`${TITLE}: components you add to your project and own.`).version(version);

program
    .command('init')
    .description('Set up the theme, project defaults and AI guidelines')
    .addOption(new Option('--preset <name>', 'starting look').choices(presets))
    .option('--primary <hex>', 'brand colour', colour)
    .option('--font <name>', 'system, inter, roboto or any font you load yourself', font)
    .option('--height <px>', 'input and button height', pixels('height'))
    .option('--radius <px>', 'corner radius', pixels('radius'))
    .addOption(new Option('--density <name>', 'spacing').choices(Object.keys(densities)))
    .addOption(new Option('--loader <name>', 'default button loader').choices(loaders))
    .option('-y, --yes', 'use defaults for anything not set')
    .option('--force', 'set up again, replacing the theme and defaults')
    .option('--no-install', 'skip installing packages')
    .action(async (flags: InitFlags) => {
        const asking = interactive && !flags.yes && (flags.force || !readConfig(process.cwd()));
        const answers = asking ? await askTheme(flags) : flags;
        const { config, protectedIn, warnings } = await init(process.cwd(), {
            ...defaultTheme,
            ...answers,
            loader: answers.loader ?? 'dots',
            version,
        });

        reportProtection(protectedIn);
        warnings.forEach((warning) => prompts.log.warn(warning));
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
        const available = items.filter((item) => item.name !== 'core');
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

program.parseAsync().catch((error: unknown) => {
    prompts.log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});
