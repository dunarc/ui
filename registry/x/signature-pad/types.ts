/** Across, down and when, in milliseconds. */
export type XInkPoint = [x: number, y: number, time: number];

export interface XInkColor {
    /** A dark colour. In dark mode it is lightened on screen, and the saved picture keeps it. */
    value: string;
    label: string;
}

export interface XSignaturePadLabels {
    draw: string;
    type: string;
    /** Names the Draw and Type switch. */
    way: string;
    here: string;
    name: string;
    undo: string;
    clear: string;
    ink: string;
    /** Under a signature that can't be changed. `{name}` is filled in. */
    signedBy: string;
    signed: string;
    empty: string;
}
