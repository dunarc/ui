import { bases, bundledFonts, defaultTheme, iconStyles, loaders, motions, navIndicators, primaryTexts, styles, themeReveals, type Base, type Style, type ThemeOptions } from './theme';

/** Everything the Create page can set. */
export type Design = Omit<ThemeOptions, 'preset'> & {
    loader: (typeof loaders)[number];
    motion: (typeof motions)[number];
    iconStyle: (typeof iconStyles)[number];
    navIndicator: (typeof navIndicators)[number];
    themeReveal: (typeof themeReveals)[number];
};

/** The ready colours. A code holds their place in this list, so add new ones at the end. */
export const colors = {
    red: '#dc2626',
    orange: '#ff7a33',
    amber: '#f5a524',
    yellow: '#f2cf2e',
    lime: '#a3d635',
    green: '#2fbf71',
    emerald: '#10b088',
    teal: '#14a8a0',
    cyan: '#1bb5d8',
    sky: '#38a6f5',
    blue: '#2563eb',
    indigo: '#595ce6',
    violet: '#7c4ff0',
    purple: '#9333ea',
    fuchsia: '#c026d3',
    pink: '#f06aa6',
    rose: '#e11d48',
} as const;

// A code stores places in these lists too. Adding at the end of `styles`, `bases`, `loaders`, `primaryTexts`, `motions`, `iconStyles`, `navIndicators`, `themeReveals` and `bundledFonts` keeps old codes working.
const styleNames = Object.keys(styles) as Style[];
const baseNames = Object.keys(bases) as Base[];
const fontNames = ['system', ...Object.keys(bundledFonts)];
const hexes: string[] = Object.values(colors);

/** Room for each setting. Together they stay below 2^53, the largest whole number JavaScript keeps exact. */
const sizes = [64, 64, 16, 16, 32, 32, 32, 32, 2, 8, 4];
const NONE = 0;
const OWN = 31;

// No 0, O, I or l, which look alike.
const letters = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const VERSION = 'a';
const DESIGN_LENGTH = 8;
const COLOR_LENGTH = 5;

/**
 * Motion, icon style, menu lines and theme reveal came later and the design number is full, so they share a number after the colours.
 * It is left out when all four are the defaults, one letter while it fits and two after that. Colours are 5 letters each,
 * so the length past them tells how many letters it has. A code from before keeps its meaning: one letter was the motion alone.
 */
const extras = [motions, iconStyles, themeReveals, navIndicators] as const;
const extrasLength = (rest: string): number => rest.length % COLOR_LENGTH;

function write(value: number, length: number): string {
    return Array.from({ length }, (_, index) => letters[Math.floor(value / letters.length ** index) % letters.length]).join('');
}

function read(text: string): number {
    return [...text].reduce((total, letter, index) => total + letters.indexOf(letter) * letters.length ** index, 0);
}

const placeOf = (color?: string): number => (color ? hexes.indexOf(color) + 1 || OWN : NONE);

function fullHex(color: string): string {
    return (color.length === 4 ? color.replace(/[\da-f]/gi, '$&$&') : color).toLowerCase();
}

/** The whole design as one short code, such as a5kQ2mXbT. */
export function encodePreset({ primary, chart, motion, iconStyle, navIndicator, themeReveal, ...design }: Design): string {
    const picked = [primary, chart].map((color) => color && fullHex(color));
    const values = [
        design.height - limits.height[0],
        design.radius,
        styleNames.indexOf(design.style),
        baseNames.indexOf(design.base),
        ...picked.map(placeOf),
        fontNames.indexOf(design.font),
        design.headingFont ? fontNames.indexOf(design.headingFont) + 1 : NONE,
        design.density === 'compact' ? 1 : 0,
        loaders.indexOf(design.loader),
        primaryTexts.indexOf(design.primaryText),
    ];
    const own = picked.filter((color) => placeOf(color) === OWN).map((color) => write(Number.parseInt(color!.slice(1), 16), COLOR_LENGTH));

    const picks = [motion, iconStyle, themeReveal, navIndicator];
    const extra = extras.reduceRight((total, list, index) => total * list.length + Math.max(0, (list as readonly string[]).indexOf(picks[index] ?? list[0])), 0);
    const tail = extra === 0 ? '' : write(extra, extra < letters.length ? 1 : 2);

    return VERSION + write(values.reduce((total, value, index) => total * sizes[index]! + value, 0), DESIGN_LENGTH) + own.join('') + tail;
}

/** Undefined when the code is wrong. */
export function decodePreset(code: string): Design | undefined {
    if (!code.startsWith(VERSION) || [...code].some((letter) => !letters.includes(letter))) {
        return undefined;
    }

    const values: number[] = [];
    let rest = read(code.slice(1, 1 + DESIGN_LENGTH));

    for (const size of sizes.toReversed()) {
        values.unshift(rest % size);
        rest = Math.floor(rest / size);
    }

    const [height, radius, style, base, primary, chart, font, headingFont, compact, loader, primaryText] = values as [number, number, number, number, number, number, number, number, number, number, number];
    let own = code.slice(1 + DESIGN_LENGTH);
    const tail = extrasLength(own);
    let extra = tail ? read(own.slice(-tail)) : 0;

    own = tail ? own.slice(0, -tail) : own;

    const [motion, iconStyle, themeReveal, navIndicator] = extras.map((list) => {
        const value = list[extra % list.length];

        extra = Math.floor(extra / list.length);

        return value;
    }) as [Design['motion'], Design['iconStyle'], Design['themeReveal'], Design['navIndicator']];

    const colorAt = (place: number): string | undefined => {
        if (place !== OWN) {
            return hexes[place - 1];
        }

        const color = `#${read(own.slice(0, COLOR_LENGTH)).toString(16).padStart(6, '0')}`;
        own = own.slice(COLOR_LENGTH);

        return color;
    };

    const design = {
        style: styleNames[style],
        base: baseNames[base],
        primary: colorAt(primary),
        primaryText: primaryTexts[primaryText],
        chart: colorAt(chart),
        font: fontNames[font],
        headingFont: headingFont === NONE ? undefined : fontNames[headingFont - 1],
        radius,
        height: height + limits.height[0],
        density: compact ? 'compact' : 'comfortable',
        loader: loaders[loader],
        motion,
        iconStyle,
        navIndicator,
        themeReveal,
    } as Design;

    // Writing it again catches a wrong length, and a place past the end of a list.
    return design.style && design.base && design.font && design.loader && tail < 3 && extra === 0 && design.primaryText && radius <= limits.radius[1] && design.height <= limits.height[1] && encodePreset(design) === code ? design : undefined;
}

/** Smallest and largest, in pixels. */
export const limits = { height: [28, 72], radius: [0, 32] } as const;

export const defaultDesign: Design = { style: defaultTheme.style, base: defaultTheme.base, primaryText: defaultTheme.primaryText, font: defaultTheme.font, ...styles[defaultTheme.style], loader: 'dots', motion: 'subtle', iconStyle: 'line', navIndicator: 'line', themeReveal: 'circle' };
