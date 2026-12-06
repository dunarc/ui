/** Theme generation. Pure, so the preview site uses the same code as the CLI. */
export const presets = ['neutral', 'gold', 'red'] as const;
export const densities = { comfortable: 1, compact: 0.75 } as const;
export const loaders = ['dots', 'ring', 'spokes', 'bars', 'pulse', 'bounce'] as const;
/** Fonts installed for you. Any other name is used as-is, and the project loads it. */
export const bundledFonts = { inter: 'Inter', roboto: 'Roboto' } as const;

export type Preset = (typeof presets)[number];
export type Density = keyof typeof densities;

export type ThemeOptions = {
    preset: Preset;
    /** Brand colour as hex. Overrides the preset's primary colour. */
    primary?: string;
    /** "system", a bundled font, or any installed font family. */
    font: string;
    /** Pixels. */
    radius: number;
    /** Pixels. */
    height: number;
    density: Density;
};

export const defaultTheme: ThemeOptions = {
    preset: 'neutral',
    font: 'system',
    radius: 16,
    height: 48,
    density: 'comfortable',
};

type Vars = Record<string, string>;
type Rgb = [number, number, number];

const WHITE = '#ffffff';
const INK = '#0d0d0d';

const presetVars: Record<Preset, { light: Vars; dark: Vars }> = {
    neutral: {
        light: { primary: '#171717', 'primary-foreground': WHITE, 'primary-hover': '#404040', 'primary-ink': '#171717', ring: '#171717' },
        dark: { primary: '#fafafa', 'primary-foreground': INK, 'primary-hover': '#d4d4d4', 'primary-ink': '#fafafa', ring: '#fafafa' },
    },
    gold: {
        light: {
            ...brandVars('#9e8252').light,
            'primary-foreground': WHITE,
            'primary-hover': '#73531f',
            border: 'hsl(38 9% 82%)',
            'border-strong': 'hsl(38 7% 70%)',
        },
        dark: {
            ...brandVars('#9e8252').dark,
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
        light: { ...brandVars('#981b1e').light, background: 'hsl(220 14% 96%)', muted: 'hsl(220 14% 93%)' },
        dark: { ...brandVars('#981b1e').dark, background: 'hsl(220 15% 8%)', card: 'hsl(220 14% 11%)', muted: 'hsl(220 12% 16%)' },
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

/** Moves a colour toward black or white until it is readable as text on the surface. */
function readable(hex: string, surface: string, toward: string): string {
    for (let amount = 0; amount < 1; amount += 0.05) {
        const candidate = mix(hex, toward, amount);

        if (contrast(candidate, surface) >= 4.5) {
            return candidate;
        }
    }

    return toward;
}

/** Everything the components need, worked out from one brand colour. */
export function brandVars(primary: string): { light: Vars; dark: Vars } {
    // Pure black, because every colour reaches 4.5:1 against either white or black.
    const foreground = contrast(primary, WHITE) >= 4.5 ? WHITE : '#000000';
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

function bundledFont(font: string): keyof typeof bundledFonts | undefined {
    const key = font.toLowerCase();

    return key in bundledFonts ? (key as keyof typeof bundledFonts) : undefined;
}

export function fontPackage(font: string): string | undefined {
    const key = bundledFont(font);

    return key && `@fontsource-variable/${key}`;
}

function fontFamily(font: string): string {
    const fallback = 'ui-sans-serif, system-ui, sans-serif';
    const key = bundledFont(font);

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
    const preset = presetVars[options.preset];
    const brand = options.primary ? brandVars(options.primary) : { light: {}, dark: {} };

    return [
        block(':root:root', {
            'font-family': fontFamily(options.font),
            radius: `${options.radius / 16}rem`,
            'control-height': `${options.height / 16}rem`,
            density: String(densities[options.density]),
            ...preset.light,
            ...brand.light,
        }),
        block(':root.dark', { ...preset.dark, ...brand.dark }),
    ].join('\n\n');
}

export function themeFile(options: ThemeOptions): string {
    const font = fontPackage(options.font);

    return [
        ...(font ? [`@import '${font}';\n`] : []),
        '/*\n * Your brand. This file is yours: updates never touch it.\n * Any colour from base.css can be overridden here too.\n */',
        `${themeRules(options)}\n`,
    ].join('\n');
}
