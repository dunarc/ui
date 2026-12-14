/** Theme generation. Pure, so the preview site uses the same code as the CLI. */
export const presets = ['neutral', 'gold', 'red'] as const;
export const densities = { comfortable: 1, compact: 0.75 } as const;
export const loaders = ['dots', 'ring', 'spokes', 'bars', 'pulse', 'bounce'] as const;
/** How much the components move. The first is the default. */
export const motions = ['subtle', 'full', 'none'] as const;
/** The bigger icons: lines only, or with a soft fill. The first is the default. */
export const iconStyles = ['line', 'duotone'] as const;
/** How the nav menu ties children to their parent. The first is the default. */
export const navIndicators = ['line', 'dots', 'curve', 'arrow', 'hook'] as const;
/** How the theme toggle brings in the new colours. The first is the default. */
export const themeReveals = ['circle', 'slide', 'fade', 'none'] as const;

/** Fonts installed for you. Any other name is used as-is, and the project loads it. */
export const bundledFonts = {
    inter: 'Inter',
    roboto: 'Roboto',
    geist: 'Geist',
    figtree: 'Figtree',
    'dm-sans': 'DM Sans',
    manrope: 'Manrope',
    outfit: 'Outfit',
    'space-grotesk': 'Space Grotesk',
    lora: 'Lora',
    'playfair-display': 'Playfair Display',
    'geist-mono': 'Geist Mono',
} as const;

/** The greys, as a hue and how strong it is. */
export const bases = { neutral: [0, 0], stone: [28, 8], zinc: [240, 6], slate: [216, 18], olive: [84, 9], mauve: [300, 8] } as const;

/** Each style sets a shape, which --radius, --height and --density can still change. */
export const styles = {
    dune: { radius: 16, height: 48, density: 'comfortable' },
    arc: { radius: 24, height: 48, density: 'comfortable' },
    block: { radius: 0, height: 44, density: 'comfortable' },
    reed: { radius: 12, height: 44, density: 'comfortable' },
    ledger: { radius: 8, height: 36, density: 'compact' },
} as const;

/** The colour of text on the brand colour. Auto picks the one that is easiest to read. */
export const primaryTexts = ['auto', 'white', 'black'] as const;

export type PrimaryText = (typeof primaryTexts)[number];
export type Preset = (typeof presets)[number];
export type Density = keyof typeof densities;
export type Base = keyof typeof bases;
export type Style = keyof typeof styles;

export type ThemeOptions = {
    preset: Preset;
    style: Style;
    base: Base;
    /** Brand colour as hex. Overrides the preset's primary colour. */
    primary?: string;
    primaryText: PrimaryText;
    /** Colour of charts with one series, as hex. The brand colour when left out. */
    chart?: string;
    /** "system", a bundled font, or any installed font family. */
    font: string;
    /** Headings use the same font when left out. */
    headingFont?: string;
    /** Pixels. */
    radius: number;
    /** Pixels. */
    height: number;
    density: Density;
};

export const defaultTheme: ThemeOptions = {
    preset: 'neutral',
    style: 'dune',
    base: 'neutral',
    primaryText: 'auto',
    font: 'system',
    ...styles.dune,
};

type Vars = Record<string, string>;
type Rgb = [number, number, number];

const WHITE = '#ffffff';
const INK = '#0d0d0d';

const GOLD = '#9e8252';
const RED = '#981b1e';

const presetVars: Record<Preset, { light: Vars; dark: Vars }> = {
    neutral: {
        light: { primary: '#171717', 'primary-foreground': WHITE, 'primary-hover': '#404040', 'primary-ink': '#171717', ring: '#171717' },
        dark: { primary: '#fafafa', 'primary-foreground': INK, 'primary-hover': '#d4d4d4', 'primary-ink': '#fafafa', ring: '#fafafa' },
    },
    gold: {
        light: {
            ...brandVars(GOLD).light,
            'primary-foreground': WHITE,
            'primary-hover': '#73531f',
            border: 'hsl(38 9% 82%)',
            'border-strong': 'hsl(38 7% 70%)',
        },
        dark: {
            ...brandVars(GOLD).dark,
            'primary-foreground': WHITE,
            'primary-hover': '#73531f',
            background: '#100f16',
            foreground: '#fffbf4',
            card: 'hsl(240 32% 9%)',
            muted: 'hsl(249 14% 12%)',
            'muted-foreground': '#aaa6a1',
            border: '#3c3b46',
            'border-strong': '#55545f',
        },
    },
    red: {
        light: { ...brandVars(RED).light, background: 'hsl(220 14% 96%)', muted: 'hsl(220 14% 93%)' },
        dark: { ...brandVars(RED).dark, background: 'hsl(220 15% 8%)', card: 'hsl(220 14% 11%)', muted: 'hsl(220 12% 16%)' },
    },
};

export function isHex(value: string): boolean {
    return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);
}

function toRgb(hex: string): Rgb {
    const digits = hex.length === 4 ? [...hex.slice(1)].map((digit) => digit + digit).join('') : hex.slice(1);

    return [0, 2, 4].map((start) => Number.parseInt(digits.slice(start, start + 2), 16)) as Rgb;
}

function mix(from: string, to: string, amount: number): string {
    const target = toRgb(to);

    return `#${toRgb(from)
        .map((channel, index) => Math.round(channel + (target[index]! - channel) * amount).toString(16).padStart(2, '0'))
        .join('')}`;
}

function luminance(hex: string): number {
    const [r, g, b] = toRgb(hex).map((channel) => {
        const value = channel / 255;

        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    }) as Rgb;

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];

    return (light + 0.05) / (dark + 0.05);
}

/** Moves a colour toward black or white until it stands out enough on the surface. Text needs 4.5. */
function readable(hex: string, surface: string, toward: string, ratio = 4.5): string {
    for (let amount = 0; amount < 1; amount += 0.05) {
        const candidate = mix(hex, toward, amount);

        if (contrast(candidate, surface) >= ratio) {
            return candidate;
        }
    }

    return toward;
}

/** Pure black, because every colour reaches 4.5:1 against either white or black. */
export function textOn(primary: string, text: PrimaryText): string {
    return text === 'white' || (text === 'auto' && contrast(primary, WHITE) >= 4.5) ? WHITE : '#000000';
}

/** Everything the components need, worked out from one brand colour. */
export function brandVars(primary: string, text: PrimaryText = 'auto'): { light: Vars; dark: Vars } {
    const foreground = textOn(primary, text);
    // Hover moves away from the label colour, so its contrast only improves.
    const shared = {
        primary,
        'primary-foreground': foreground,
        'primary-hover': mix(primary, foreground === WHITE ? '#000000' : WHITE, 0.2),
    };
    // Measured on the muted and hover-tinted surfaces, where text contrast is lowest.
    const lightInk = readable(primary, '#e6e6e6', '#000000');
    const darkInk = readable(primary, '#2e2e2e', WHITE);

    return {
        light: { ...shared, 'primary-ink': lightInk, ring: lightInk },
        dark: { ...shared, 'primary-ink': darkInk, ring: darkInk },
    };
}

/** The library's own greys in another tint. */
export function baseVars(base: Base): { light: Vars; dark: Vars } {
    const [hue, strength] = bases[base];
    const greys = (shades: Record<string, number>): Vars => (strength === 0 ? {} : Object.fromEntries(Object.entries(shades).map(([name, shade]) => [name, `hsl(${hue} ${strength}% ${shade}%)`])));

    return {
        light: greys({ foreground: 5, muted: 96, 'muted-foreground': 39, border: 87, 'border-strong': 68 }),
        dark: greys({ background: 6, card: 9, muted: 14, 'muted-foreground': 67, border: 20, 'border-strong': 38 }),
    };
}

const filledFields = { field: 'var(--muted)', 'field-border': 'transparent' };

function styleVars({ style, base }: ThemeOptions): { light: Vars; dark: Vars } {
    const [hue, strength] = bases[base];

    return {
        light: {
            ...(style === 'arc' ? { ...filledFields, 'button-radius': '9999px' } : {}),
            // Cards without a line need a page that is darker than they are.
            ...(style === 'reed' ? { ...filledFields, 'card-border': 'transparent', background: `hsl(${hue} ${strength}% 96%)`, muted: `hsl(${hue} ${strength}% 94%)` } : {}),
        },
        dark: {},
    };
}

function chartVars(chart: string): { light: Vars; dark: Vars } {
    return { light: { chart: readable(chart, WHITE, '#000000', 3) }, dark: { chart: readable(chart, '#171717', WHITE, 3) } };
}

function bundledFont(font: string): keyof typeof bundledFonts | undefined {
    const key = font.toLowerCase().replaceAll(' ', '-');

    return key in bundledFonts ? (key as keyof typeof bundledFonts) : undefined;
}

const ownHeadingFont = ({ font, headingFont }: ThemeOptions): boolean => headingFont !== undefined && headingFont !== font;

/** The npm packages that hold the theme's fonts. */
export function fontPackages({ font, headingFont }: ThemeOptions): string[] {
    const keys = new Set([font, headingFont ?? font].map(bundledFont));

    return [...keys].flatMap((key) => (key ? [`@fontsource-variable/${key}`] : []));
}

export function fontFamily(font: string): string {
    const key = bundledFont(font);
    const fallback = key === 'lora' || key === 'playfair-display' ? 'ui-serif, Georgia, serif' : key === 'geist-mono' ? 'ui-monospace, monospace' : 'ui-sans-serif, system-ui, sans-serif';

    if (key) {
        return `'${bundledFonts[key]} Variable', ${bundledFonts[key]}, ${fallback}`;
    }

    return font === 'system' ? fallback : `'${font}', ${fallback}`;
}

function block(selector: string, vars: Vars): string {
    const lines = Object.entries(vars).map(([name, value]) => `    --${name}: ${value};`);

    return `${selector} {\n${lines.join('\n')}\n}`;
}

export function themeRules(options: ThemeOptions): string {
    const none = { light: {}, dark: {} };
    // Neutral has no brand colour: its buttons are black in light mode and white in dark mode.
    const brand = options.primary ?? (options.primaryText === 'auto' ? undefined : { neutral: undefined, gold: GOLD, red: RED }[options.preset]);
    const looks = [
        presetVars[options.preset],
        baseVars(options.base),
        styleVars(options),
        brand ? brandVars(brand, options.primaryText) : none,
        options.chart ? chartVars(options.chart) : none,
    ];

    return [
        block(':root:root', {
            'font-family': fontFamily(options.font),
            ...(ownHeadingFont(options) ? { 'heading-family': fontFamily(options.headingFont!) } : {}),
            radius: `${options.radius / 16}rem`,
            'control-height': `${options.height / 16}rem`,
            density: String(densities[options.density]),
            ...Object.assign({}, ...looks.map((look) => look.light)),
        }),
        block(':root.dark', Object.assign({}, ...looks.map((look) => look.dark))),
    ].join('\n\n');
}

export function themeFile(options: ThemeOptions): string {
    const fonts = fontPackages(options);

    return [
        ...(fonts.length > 0 ? [`${fonts.map((font) => `@import '${font}';`).join('\n')}\n`] : []),
        '/*\n * Your brand. This file is yours: updates never touch it.\n * Any colour from base.css can be overridden here too.\n */',
        `${themeRules(options)}\n`,
    ].join('\n');
}
