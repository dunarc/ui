import type { XEyeShape } from './types';

/** A circle with eight soft petals, in a box of 100 by 100. */
function flower(): string {
    const points = Array.from({ length: 144 }, (_, index) => {
        const angle = (2 * Math.PI * index) / 144;
        const radius = 43 + 4.5 * Math.cos(8 * angle);

        return `${(50 + radius * Math.cos(angle)).toFixed(1)} ${(50 + radius * Math.sin(angle)).toFixed(1)}`;
    });

    return `M${points.join('L')}Z`;
}

/** The outline of each body, in a box of 100 by 100. */
export const eyeShapes: Record<Exclude<XEyeShape, 'none'>, string> = {
    square: 'M30 4H70A26 26 0 0 1 96 30V70A26 26 0 0 1 70 96H30A26 26 0 0 1 4 70V30A26 26 0 0 1 30 4Z',
    circle: 'M50 3A47 47 0 0 1 50 97A47 47 0 0 1 50 3Z',
    flower: flower(),
    arch: 'M50 2A44 44 0 0 1 94 46V84A14 14 0 0 1 80 98H20A14 14 0 0 1 6 84V46A44 44 0 0 1 50 2Z',
    drop: 'M50 2C60 18 92 38 92 60A42 38 0 0 1 8 60C8 38 40 18 50 2Z',
};
