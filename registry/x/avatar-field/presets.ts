export interface XAvatarPreset {
    /** The address of the picture, from your own site. */
    src: string;
    /** Read by screen readers, such as "Blue, smiling". */
    label: string;
    /** Your own key for it, such as "blue", sent with @preset. */
    value?: string;
}

/** Simple faces, drawn on a coloured circle. Dark features keep them readable on every colour. */
const faces: [value: string, label: string, colour: string, eyesY: number, mouth: string][] = [
    ['blue', 'Blue, smiling', '#257de0', 25, 'M20 35q8 7 16 0'],
    ['orange', 'Orange, calm', '#f47230', 26, 'M21 36h14'],
    ['green', 'Green, laughing', '#00b894', 25, 'M22 34q6 9 12 0z'],
    ['yellow', 'Yellow, happy', '#f2a600', 26, 'M22 35q6 6 12 0'],
    ['pink', 'Pink, smirking', '#ee7fac', 25, 'M22 36q6 4 12-2'],
    ['purple', 'Purple, surprised', '#9887ef', 26, 'M24 36a4 4 0 0 0 8 0z'],
    ['red', 'Red, grinning', '#ec6263', 25, 'M20 34q8 8 16 0'],
];

const svg = (colour: string, eyesY: number, mouth: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="28" r="28" fill="${colour}"/><circle cx="20" cy="${eyesY}" r="3" fill="#0d0d0d"/><circle cx="36" cy="${eyesY}" r="3" fill="#0d0d0d"/><path d="${mouth}" fill="none" stroke="#0d0d0d" stroke-width="2.5" stroke-linecap="round"/></svg>`;

export const xAvatarPresets: XAvatarPreset[] = faces.map(([value, label, colour, eyesY, mouth]) => ({
    value,
    label,
    src: `data:image/svg+xml,${encodeURIComponent(svg(colour, eyesY, mouth))}`,
}));

/** Draws a preset as a square PNG, so it uploads like any other photo. */
export async function presetFile(preset: XAvatarPreset, size = 512): Promise<File | undefined> {
    const image = new Image();

    image.crossOrigin = 'anonymous';
    image.src = preset.src;

    try {
        await image.decode();
    } catch {
        return undefined;
    }

    const canvas = document.createElement('canvas');

    canvas.width = canvas.height = size;
    canvas.getContext('2d')?.drawImage(image, 0, 0, size, size);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));

    return blob ? new File([blob], `${preset.value ?? 'avatar'}.png`, { type: 'image/png' }) : undefined;
}
