import type { Template } from '../../../../packages/cli/src/create';
import type { Indent } from '../../../../packages/cli/src/indent';
import { colors, encodePreset, limits as allowed, type Design } from '../../../../packages/cli/src/preset';
import { bases, bundledFonts, contrast, iconStyles, loaders, motions, navIndicators, styles, textOn, themeReveals, type Base, type Style } from '../../../../packages/cli/src/theme';

/** The rows of the panel, in order. Each group is one card. */
export const groups = [['style'], ['base', 'primary', 'primaryText', 'chart'], ['headingFont', 'font'], ['radius', 'height', 'density', 'loader', 'iconStyle'], ['navIndicator', 'motion', 'themeReveal']] as const;

export type Setting = (typeof groups)[number][number];

export const settings = groups.flat() as Setting[];

export const titles: Record<Setting, string> = {
    style: 'Style',
    base: 'Base color',
    primary: 'Brand color',
    primaryText: 'Text on brand',
    chart: 'Chart color',
    headingFont: 'Heading font',
    font: 'Body font',
    radius: 'Corners',
    height: 'Control height',
    density: 'Spacing',
    loader: 'Loader',
    iconStyle: 'Icons',
    navIndicator: 'Menu lines',
    motion: 'Motion',
    themeReveal: 'Theme reveal',
};

/** How the page opens. */
export const startDesign: Design = { style: 'dune', base: 'neutral', primaryText: 'auto', chart: colors.orange, font: 'geist', ...styles.dune, loader: 'dots', motion: 'subtle', iconStyle: 'line', navIndicator: 'line', themeReveal: 'circle' };

/** Where the exact sliders end. Larger sizes look broken, so only the command line takes them. */
export const limits = { radius: [allowed.radius[0], 28], height: [36, 60] } as const;

export type Choice = { value: string | number; label: string; text?: string };

const named = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);
const names = (values: readonly string[]): Choice[] => values.map((value) => ({ value, label: named(value) }));
const sizes = (values: Record<string, number>): Choice[] => Object.entries(values).map(([label, value]) => ({ value, label, text: `${value}px` }));

const styleText: Record<Style, string> = {
    dune: 'Soft and roomy',
    arc: 'Round, with filled fields',
    block: 'Square and sharp',
    reed: 'Light, with no lines around cards',
    ledger: 'Small and tight, for busy screens',
};

const motionText: Record<(typeof motions)[number], string> = {
    subtle: 'Calm and quick',
    full: 'Livelier, with springs',
    none: 'Only short fades',
};

const iconText: Record<(typeof iconStyles)[number], string> = {
    line: 'Lines only',
    duotone: 'A soft fill in the bigger icons',
};

const indicatorText: Record<(typeof navIndicators)[number], string> = {
    line: 'A line beside the children',
    dots: 'A dot beside each child',
    curve: 'A curved branch to each child',
    arrow: 'An arrow to each child',
    hook: 'A hooked arrow to this page',
};

const revealText: Record<(typeof themeReveals)[number], string> = {
    circle: 'Spreads from the toggle',
    slide: 'Slides in from the left',
    fade: 'Fades in',
    none: 'Changes at once',
};

const fonts: Choice[] = [...Object.entries(bundledFonts).map(([value, label]) => ({ value, label })), { value: 'system', label: 'System' }].sort((a, b) => Number(b.value === 'geist') - Number(a.value === 'geist'));
const swatches: Choice[] = Object.entries(colors).map(([name, value]) => ({ value, label: named(name) }));

/** An empty value means the setting is left out. */
export const choices: Record<Setting, Choice[]> = {
    style: names(Object.keys(styles)).map((choice) => ({ ...choice, text: styleText[choice.value as Style] })),
    base: names(Object.keys(bases)),
    primary: [{ value: '', label: 'Neutral' }, ...swatches],
    primaryText: [{ value: 'auto', label: 'Automatic', text: 'The easiest to read' }, ...names(['white', 'black'])],
    chart: [{ value: '', label: 'Same as brand' }, ...swatches],
    headingFont: [{ value: '', label: 'Same as body' }, ...fonts],
    font: fonts,
    radius: sizes({ None: 0, Small: 8, Medium: 12, Large: 16, Round: 24 }),
    height: sizes({ Small: 36, Medium: 44, Large: 48, 'Extra large': 56 }),
    density: names(['comfortable', 'compact']),
    loader: names(loaders),
    iconStyle: names(iconStyles).map((choice) => ({ ...choice, text: iconText[choice.value as (typeof iconStyles)[number]] })),
    navIndicator: names(navIndicators).map((choice) => ({ ...choice, text: indicatorText[choice.value as (typeof navIndicators)[number]] })),
    motion: names(motions).map((choice) => ({ ...choice, text: motionText[choice.value as (typeof motions)[number]] })),
    themeReveal: names(themeReveals).map((choice) => ({ ...choice, text: revealText[choice.value as (typeof themeReveals)[number]] })),
};

/** The current choice in words. */
export function shown(design: Design, setting: Setting): string {
    const value = design[setting] ?? '';
    const choice = choices[setting].find((item) => item.value === value);

    return choice?.label ?? (typeof value === 'number' ? `${value}px` : value);
}

/** The text on the brand color, when it is hard to read there. */
export function hardToRead({ primary, primaryText }: Design): string | undefined {
    const level = primary ? contrast(primary, textOn(primary, primaryText)) : Infinity;

    return level < 4.5 ? `This text is hard to read on your color. Its contrast is ${level.toFixed(1)}, and 4.5 is the recommended minimum.` : undefined;
}

/** Neutral buttons are black in light mode and white in dark mode, so their text cannot be one color. */
const checked = (design: Design): Design => (design.primary ? design : { ...design, primaryText: 'auto' });

/** A style brings its own shape. Everything else changes alone. */
export function withChoice(design: Design, setting: Setting, value: string | number): Design {
    return checked({ ...design, ...(setting === 'style' ? styles[value as Style] : {}), [setting]: value === '' ? undefined : value });
}

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

/** A new design. Locked settings stay as they are. */
export function shuffled(design: Design, locked: ReadonlySet<Setting>): Design {
    const style = pick(Object.keys(styles) as Style[]);
    const random: Design = {
        ...styles[style],
        style,
        base: pick(Object.keys(bases) as Base[]),
        primary: String(pick(choices.primary).value) || undefined,
        primaryText: 'auto',
        chart: String(pick(choices.chart).value) || undefined,
        headingFont: String(pick(choices.headingFont).value) || undefined,
        // Long text in a serif or code font is hard to read in an app.
        font: String(pick(fonts.filter(({ value }) => !['lora', 'playfair-display', 'geist-mono', 'system'].includes(String(value)))).value),
        loader: pick(loaders),
        iconStyle: pick(iconStyles),
        navIndicator: pick(navIndicators),
        // How much things move is a choice about the app, not its look, so it stays, and so does the theme reveal.
        motion: design.motion,
        themeReveal: design.themeReveal,
    };

    return checked({ ...random, ...Object.fromEntries([...locked].map((setting) => [setting, design[setting]])) });
}

/** How each package manager runs a command without installing it. */
export const runners = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' };

export type Manager = keyof typeof runners;
export const managers = Object.keys(runners) as Manager[];

/** An existing project keeps the indentation it has, which init finds itself. */
export type Project = { isNew: boolean; template: Template; all: boolean; indent?: Indent };

export const indentChoices: { value: Indent; label: string }[] = [
    { value: 4, label: '4 spaces' },
    { value: 2, label: '2 spaces' },
    { value: 'tabs', label: 'Tabs' },
];

/** One command for a new project. An existing one is set up first, then gets its components. */
export function projectCommands(design: Design, { isNew, template, all, indent = 4 }: Project, manager: Manager = 'npm'): string[] {
    const run = `${runners[manager]} dunarc`;
    const preset = `--preset ${encodePreset(design)}`;

    return isNew ? [`${run} create my-app --${template} ${preset}${indent === 4 ? '' : ` --indent ${indent}`}${all ? ' --all' : ''}`] : [`${run} init ${preset}`, ...(all ? [`${run} add --all`] : [])];
}

export function projectPrompt(design: Design, project: Project): string {
    const commands = projectCommands(design, project).map((command) => `\`${command}\``).join(', then ');

    return `Set up DunarcUI. Run ${commands}. Then read .agents/skills/dunarc-ui/SKILL.md and .agents/skills/coding-style/SKILL.md${project.isNew ? ' in the new project' : ''}. Use those components for every page you build, and write all code in that style. If I use Claude Code, Cursor, VS Code or Codex, also run \`npx dunarc mcp init --client\` with claude, cursor, vscode or codex.`;
}
