import { bases, bundledFonts, defaultTheme, loaders, motions, primaryTexts, styles, type Base, type Style, type ThemeOptions } from './theme';

/** Everything the Create page can set. */
export type Design = Omit<ThemeOptions, 'preset'> & { loader: (typeof loaders)[number]; motion: (typeof motions)[number] };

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

// A code stores places in these lists too. Adding at the end of `styles`, `bases`, `loaders`, `primaryTexts`, `motions` and `bundledFonts` keeps old codes working.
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
 * Motion came later and the design number is full, so it is one letter after the colours, left out for the default.
 * Colours are 5 letters each, so a length that is one over tells the letter is there, and older codes stay the same.
 */
const hasMotionLetter = (rest: string): boolean => rest.length % COLOR_LENGTH === 1;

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
export function encodePreset({ primary, chart, motion, ...design }: Design): string {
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

    const motionLetter = motion && motion !== motions[0] ? letters[motions.indexOf(motion)] : '';

    return VERSION + write(values.reduce((total, value, index) => total * sizes[index]! + value, 0), DESIGN_LENGTH) + own.join('') + motionLetter;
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
    const motion = hasMotionLetter(own) ? motions[letters.indexOf(own.at(-1)!)] : motions[0];

    own = hasMotionLetter(own) ? own.slice(0, -1) : own;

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
    } as Design;

    // Writing it again catches a wrong length, and a place past the end of a list.
    return design.style && design.base && design.font && design.loader && design.motion && design.primaryText && radius <= limits.radius[1] && design.height <= limits.height[1] && encodePreset(design) === code ? design : undefined;
}

/** Smallest and largest, in pixels. */
export const limits = { height: [28, 72], radius: [0, 32] } as const;

export const defaultDesign: Design = { style: defaultTheme.style, base: defaultTheme.base, primaryText: defaultTheme.primaryText, font: defaultTheme.font, ...styles[defaultTheme.style], loader: 'dots', motion: 'subtle' };
