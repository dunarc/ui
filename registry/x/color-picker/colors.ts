import { colorToString, convertToHsb, convertToRgb, parseColor, type Color } from 'reka-ui';

/** Hue to 360, the rest to 100, and alpha to 1. Keeps the hue of greys, which hex cannot. */
export type XHsb = { space: 'hsb'; h: number; s: number; b: number; alpha: number };

export type XColorFormat = 'hex' | 'rgb' | 'hsl';

export type XColorSwatch = string | { value: string; label: string };

export const defaultSwatches: XColorSwatch[] = [
    { value: '#dc2626', label: 'Red' },
    { value: '#ea580c', label: 'Orange' },
    { value: '#eab308', label: 'Yellow' },
    { value: '#16a34a', label: 'Green' },
    { value: '#0f766e', label: 'Teal' },
    { value: '#2563eb', label: 'Blue' },
    { value: '#7c3aed', label: 'Purple' },
    { value: '#db2777', label: 'Pink' },
];

/** Reads hex with or without the "#", and rgb() or hsl() with commas or spaces. */
export function readColor(text: string | null | undefined, alpha = true): XHsb | undefined {
    const value = (text ?? '').trim().toLowerCase();
    const hex = /^#?([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/.exec(value)?.[1];
    const [, space, inside = ''] = /^(rgb|hsl)a?\((.+)\)$/.exec(value) ?? [];
    const [first, second, third, opacity = '1'] = inside.match(/[\d.]+%?/g) ?? [];
    const opaque = opacity.endsWith('%') ? parseFloat(opacity) / 100 : opacity;

    try {
        const color = convertToHsb(parseColor(hex ? `#${hex}` : `${space}(${first}, ${second}, ${third}, ${opaque})`)) as XHsb;

        return { ...color, alpha: alpha ? Math.round(color.alpha * 100) / 100 : 1 };
    } catch {
        return undefined;
    }
}

export function writeColor(color: XHsb, format: XColorFormat = 'hex'): string {
    return colorToString(color as Color, format);
}

/** Black or white, whichever is easier to read on the color. */
export function textOn(color: XHsb): string {
    const { r, g, b } = convertToRgb(color as Color) as { r: number; g: number; b: number };
    const [red, green, blue] = [r, g, b].map((part) => (part / 255 <= 0.04045 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179 ? '#000000' : '#ffffff';
}

/** Squares that show through a see-through color. */
export const checks = 'repeating-conic-gradient(#d4d4d4 0 25%, #ffffff 0 50%) 0 0 / 0.5rem 0.5rem';

/** A background of the color, over the squares when it is see-through. */
export function paint(color: XHsb): string {
    const solid = writeColor(color);

    return color.alpha < 1 ? `linear-gradient(${solid}, ${solid}), ${checks}` : solid;
}
