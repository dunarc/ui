import type { XMark, XMarkPoint } from './types';

/** Lines get thicker on bigger pictures, so they look the same once the picture is shown. */
export function lineWidthFor(width: number, height: number): number {
    return Math.max(3, Math.round(Math.max(width, height) / 250));
}

export const fontSizeFor = (width: number, height: number) => lineWidthFor(width, height) * 6;

/** A dark outline for light colours, and a white one for the rest, so text shows on any picture. */
export function outlineFor(color: string): string {
    const hex = color.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((start) => parseInt(hex.length === 3 ? hex[start / 2]!.repeat(2) : hex.slice(start, start + 2), 16));

    return (r! * 299 + g! * 587 + b! * 114) / 1000 > 186 ? '#0d0d0d' : '#ffffff';
}

function pen(context: CanvasRenderingContext2D, points: XMarkPoint[], width: number): void {
    const [first, ...rest] = points;

    if (!first) {
        return;
    }

    if (!rest.length) {
        context.beginPath();
        context.arc(first[0], first[1], width / 2, 0, Math.PI * 2);
        context.fill();

        return;
    }

    // Curves through the middle of each pair of points, so a quick stroke looks smooth.
    context.beginPath();
    context.moveTo(first[0], first[1]);
    rest.forEach((point, index) => {
        const next = rest[index + 1];

        if (next) {
            context.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
        } else {
            context.lineTo(point[0], point[1]);
        }
    });
    context.stroke();
}

function arrow(context: CanvasRenderingContext2D, from: XMarkPoint, to: XMarkPoint, width: number): void {
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const head = width * 4.5;

    context.beginPath();
    context.moveTo(from[0], from[1]);
    context.lineTo(to[0], to[1]);
    context.moveTo(to[0] - head * Math.cos(angle - 0.5), to[1] - head * Math.sin(angle - 0.5));
    context.lineTo(to[0], to[1]);
    context.lineTo(to[0] - head * Math.cos(angle + 0.5), to[1] - head * Math.sin(angle + 0.5));
    context.stroke();
}

/** Draws marks on a canvas the size of the picture. */
export function drawMarks(context: CanvasRenderingContext2D, marks: XMark[], width: number, height: number, font = 'sans-serif'): void {
    const line = lineWidthFor(width, height);

    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = line;

    for (const mark of marks) {
        context.strokeStyle = mark.color;
        context.fillStyle = mark.color;

        if (mark.type === 'pen') {
            pen(context, mark.points, line);
        } else if (mark.type === 'arrow') {
            arrow(context, mark.from, mark.to, line);
        } else if (mark.type === 'box') {
            context.strokeRect(Math.min(mark.from[0], mark.to[0]), Math.min(mark.from[1], mark.to[1]), Math.abs(mark.to[0] - mark.from[0]), Math.abs(mark.to[1] - mark.from[1]));
        } else if (mark.type === 'circle') {
            context.beginPath();
            context.ellipse((mark.from[0] + mark.to[0]) / 2, (mark.from[1] + mark.to[1]) / 2, Math.abs(mark.to[0] - mark.from[0]) / 2, Math.abs(mark.to[1] - mark.from[1]) / 2, 0, 0, Math.PI * 2);
            context.stroke();
        } else if (mark.type === 'text') {
            context.save();
            context.font = `600 ${fontSizeFor(width, height)}px ${font}`;
            context.textBaseline = 'top';
            context.lineWidth = line * 1.6;
            context.strokeStyle = outlineFor(mark.color);
            context.strokeText(mark.text, mark.at[0], mark.at[1]);
            context.fillText(mark.text, mark.at[0], mark.at[1]);
            context.restore();
        }
    }
}

/** The picture with its marks, as a file with the same name. JPEG and WebP stay so, to keep the file small; others become PNG. */
export function markedFile(image: HTMLImageElement, marks: XMark[], name: string, type: string, font?: string): Promise<File> {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    const kept = type === 'image/jpeg' || type === 'image/webp' ? type : 'image/png';

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);
    drawMarks(context, marks, canvas.width, canvas.height, font);

    return new Promise((resolve, reject) =>
        canvas.toBlob(
            (blob) => (blob ? resolve(new File([blob], kept === type ? name : name.replace(/\.\w+$/, '') + '.png', { type: kept })) : reject(new Error('The picture could not be saved.'))),
            kept,
            0.92,
        ),
    );
}
