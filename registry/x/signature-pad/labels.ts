import type { XInkColor, XSignaturePadLabels } from './types';

export const signatureInks: XInkColor[] = [
    { value: '#0d0d0d', label: 'Black' },
    { value: '#1d4ed8', label: 'Blue' },
];

export const signaturePadLabels: XSignaturePadLabels = {
    draw: 'Draw',
    type: 'Type',
    way: 'How to sign',
    here: 'Sign here with your finger or mouse',
    name: 'Your name',
    undo: 'Undo the last stroke',
    clear: 'Clear',
    ink: 'Ink color',
    signedBy: 'Signed by {name}',
    signed: 'Signed',
    empty: 'Not signed yet',
};
