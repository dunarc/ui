import type { XInkPoint } from './types';

/** A stroke and the shape of its ink. */
export interface XInkStroke {
    points: XInkPoint[];
    path: string;
}

type Spot = [x: number, y: number];

/** The thinnest a line gets, next to the thickest. */
const THIN = 0.28;
/** Space left around the ink in the saved picture. */
const MARGIN = 8;

const round = (value: number) => Math.round(value * 10) / 10;

/** Curves through the middle of each pair of spots, so a quick stroke looks smooth. */
function curve(spots: Spot[]): string {
    return spots
        .map(([x, y], index) => {
            const next = spots[index + 1] ?? [x, y];

            return `Q${round(x)} ${round(y)} ${round((x + next[0]) / 2)} ${round((y + next[1]) / 2)}`;
        })
        .join('');
}

/** The outline of a stroke. The line gets thinner as the pen speeds up, and tapers at both ends. */
export function inkPath(points: XInkPoint[], pen: number): string {
    const [first] = points;

    if (!first) {
        return '';
    }

    if (points.length < 3) {
        const radius = pen / 2;

        return `M${round(first[0] - radius)} ${round(first[1])}a${radius} ${radius} 0 1 0 ${pen} 0a${radius} ${radius} 0 1 0 ${-pen} 0Z`;
    }

    const left: Spot[] = [];
    const right: Spot[] = [];
    let width = pen * 0.75;

    points.forEach((point, index) => {
        const before = points[Math.max(0, index - 1)]!;
        const after = points[Math.min(points.length - 1, index + 1)]!;
        const across = after[0] - before[0];
        const down = after[1] - before[1];
        const length = Math.hypot(across, down) || 1;
        const speed = length / Math.max(1, after[2] - before[2]);
        const taper = Math.min(1, (index + 1) / 4, (points.length - index) / 5);

        // Eases towards the new width, because ink does not change at once.
        width += (pen * Math.max(THIN, 1 - speed * 0.28) - width) * 0.25;

        const half = (width * (0.35 + 0.65 * taper)) / 2;
        const offset: Spot = [(-down / length) * half, (across / length) * half];

        left.push([point[0] + offset[0], point[1] + offset[1]]);
        right.unshift([point[0] - offset[0], point[1] - offset[1]]);
    });

    return `M${round(left[0]![0])} ${round(left[0]![1])}${curve(left)}L${round(right[0]![0])} ${round(right[0]![1])}${curve(right)}Z`;
}

/** The box around the ink. */
function boundsOf(strokes: XInkStroke[], pen: number) {
    const points = strokes.flatMap((stroke) => stroke.points);
    const edge = pen + MARGIN;
    // Not Math.min(...points), which fails on a very long signature.
    const box = points.reduce(
        ([left, top, right, bottom], [x, y]) => [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)] as const,
        [Infinity, Infinity, -Infinity, -Infinity] as const,
    );

    return {
        x: Math.floor(box[0] - edge),
        y: Math.floor(box[1] - edge),
        width: Math.ceil(box[2] - box[0] + edge * 2),
        height: Math.ceil(box[3] - box[1] + edge * 2),
    };
}

/** A canvas with sharp ink for print, or undefined where there is none, such as in tests. */
function canvasOf(width: number, height: number) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const scale = 3;

    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    context?.scale(scale, scale);

    return context ? { canvas, context } : undefined;
}

/** The strokes as an SVG picture, cut to the ink. */
export function inkToSvg(strokes: XInkStroke[], color: string, pen: number): string {
    const { x, y, width, height } = boundsOf(strokes, pen);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}"><path fill="${color}" d="${strokes.map((stroke) => stroke.path).join('')}"/></svg>`;

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The strokes as a PNG picture with a clear background, cut to the ink. */
export function inkToPng(strokes: XInkStroke[], color: string, pen: number): string {
    const { x, y, width, height } = boundsOf(strokes, pen);
    const drawing = canvasOf(width, height);

    if (!drawing) {
        return '';
    }

    drawing.context.translate(-x, -y);
    drawing.context.fillStyle = color;
    strokes.forEach((stroke) => drawing.context.fill(new Path2D(stroke.path)));

    return drawing.canvas.toDataURL('image/png');
}

/** A typed name as a PNG picture, because another computer may not have the same handwriting font. */
export function nameToPng(name: string, color: string, font: string): string {
    const size = 48;
    const measure = canvasOf(1, 1);

    if (!measure) {
        return '';
    }

    measure.context.font = `${size}px ${font}`;

    const text = measure.context.measureText(name);
    // Handwriting fonts reach past their own width, and above and below the line.
    const left = Math.max(0, text.actualBoundingBoxLeft) + MARGIN;
    const top = text.actualBoundingBoxAscent + MARGIN;
    const drawing = canvasOf(left + Math.max(text.width, text.actualBoundingBoxRight) + MARGIN, top + text.actualBoundingBoxDescent + MARGIN)!;

    drawing.context.font = `${size}px ${font}`;
    drawing.context.fillStyle = color;
    drawing.context.fillText(name, left, top);

    return drawing.canvas.toDataURL('image/png');
}

/** Turns the picture into a file for an upload. */
export function signatureToFile(signature: string, name = 'signature'): File {
    const [head, body] = [signature.slice(0, signature.indexOf(',')), signature.slice(signature.indexOf(',') + 1)];
    const type = head.slice(5).split(';')[0]!;
    const content = head.endsWith('base64') ? Uint8Array.from(atob(body), (letter) => letter.charCodeAt(0)) : decodeURIComponent(body);

    return new File([content], `${name}.${type === 'image/png' ? 'png' : 'svg'}`, { type });
}
