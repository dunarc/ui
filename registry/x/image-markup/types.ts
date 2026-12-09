/** A point on the picture, in the picture's own pixels. */
export type XMarkPoint = [x: number, y: number];

export type XMarkTool = 'pen' | 'arrow' | 'box' | 'circle' | 'text';

/** One mark drawn on a picture. Kept as shapes, so marks can still be changed until the picture is saved. */
export type XMark =
    | { type: 'pen'; color: string; points: XMarkPoint[] }
    | { type: 'arrow' | 'box' | 'circle'; color: string; from: XMarkPoint; to: XMarkPoint }
    | { type: 'text'; color: string; at: XMarkPoint; text: string };

export interface XMarkColor {
    value: string;
    label: string;
}
