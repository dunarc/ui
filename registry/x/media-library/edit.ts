/** A box on the picture as fractions of its size, so it holds when the preview is resized. */
export type XCropBox = { x: number; y: number; width: number; height: number };

export type XImageEdit = {
    /** Quarter turns clockwise: 0, 1, 2 or 3. */
    turns: number;
    /** Degrees, from -45 to 45. */
    straighten: number;
    flipX: boolean;
    flipY: boolean;
    crop: XCropBox;
};

export const fullCrop = (): XCropBox => ({ x: 0, y: 0, width: 1, height: 1 });

export const noEdit = (): XImageEdit => ({ turns: 0, straighten: 0, flipX: false, flipY: false, crop: fullCrop() });

export function isEdited(edit: XImageEdit): boolean {
    const { x, y, width, height } = edit.crop;

    return edit.turns % 4 !== 0 || edit.straighten !== 0 || edit.flipX || edit.flipY || x !== 0 || y !== 0 || width !== 1 || height !== 1;
}

/** The picture's size after its quarter turns. */
export function turnedSize(width: number, height: number, turns: number): { width: number; height: number } {
    return turns % 2 ? { width: height, height: width } : { width, height };
}

/** How much a picture tilted by `degrees` must grow to fill its frame, so no corner shows empty. */
export function straightenScale(width: number, height: number, degrees: number): number {
    const angle = Math.abs((degrees * Math.PI) / 180);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];

    return Math.max((width * cos + height * sin) / width, (width * sin + height * cos) / height);
}

/** The largest box of a ratio that fits the frame, centred. A ratio of 0 is the whole frame. */
export function cropForRatio(ratio: number, frame: { width: number; height: number }): XCropBox {
    if (!ratio) {
        return fullCrop();
    }

    const frameRatio = frame.width / frame.height;
    const [width, height] = ratio > frameRatio ? [1, frameRatio / ratio] : [ratio / frameRatio, 1];

    return { x: (1 - width) / 2, y: (1 - height) / 2, width, height };
}

/** Keeps a box inside the frame and at least `min` of it in size. */
export function clampCrop(box: XCropBox, min = 0.05): XCropBox {
    const width = Math.min(1, Math.max(min, box.width));
    const height = Math.min(1, Math.max(min, box.height));

    return { width, height, x: Math.min(1 - width, Math.max(0, box.x)), y: Math.min(1 - height, Math.max(0, box.y)) };
}

/** Moves a box by fractions of the frame. */
export function moveCrop(box: XCropBox, dx: number, dy: number): XCropBox {
    return clampCrop({ ...box, x: box.x + dx, y: box.y + dy });
}

export type XCropHandle = 'nw' | 'ne' | 'sw' | 'se';

/**
 * Drags one corner. With a ratio, the box keeps it, with the frame's own ratio
 * turning the box's fractions back into a real shape.
 */
export function resizeCrop(box: XCropBox, handle: XCropHandle, dx: number, dy: number, ratio: number, frameRatio: number, min = 0.05): XCropBox {
    const left = handle === 'nw' || handle === 'sw';
    const top = handle === 'nw' || handle === 'ne';
    // The corner that stays put.
    const anchorX = left ? box.x + box.width : box.x;
    const anchorY = top ? box.y + box.height : box.y;
    const limitX = left ? anchorX : 1 - anchorX;
    const limitY = top ? anchorY : 1 - anchorY;

    let width = Math.min(limitX, Math.max(min, box.width + (left ? -dx : dx)));
    let height = Math.min(limitY, Math.max(min, box.height + (top ? -dy : dy)));

    if (ratio) {
        // Height in frame fractions for this width, at the ratio.
        const heightFor = (w: number) => (w * frameRatio) / ratio;

        height = heightFor(width);

        if (height > limitY) {
            height = limitY;
            width = (height * ratio) / frameRatio;
        }
    }

    return { width, height, x: left ? anchorX - width : anchorX, y: top ? anchorY - height : anchorY };
}

/** Draws the picture, `size` being its natural size, with every change but the crop, into a frame of `scale` times its turned size. */
export function drawFrame(context: CanvasRenderingContext2D, image: CanvasImageSource, size: { width: number; height: number }, edit: XImageEdit, scale: number): void {
    const frame = turnedSize(size.width, size.height, edit.turns);
    const grow = straightenScale(frame.width, frame.height, edit.straighten);

    context.save();
    context.translate((frame.width * scale) / 2, (frame.height * scale) / 2);
    context.rotate((edit.straighten * Math.PI) / 180);
    context.scale(scale * grow * (edit.flipX ? -1 : 1), scale * grow * (edit.flipY ? -1 : 1));
    context.rotate((edit.turns * Math.PI) / 2);
    context.drawImage(image, -size.width / 2, -size.height / 2, size.width, size.height);
    context.restore();
}

/** The size of the picture that saving makes, in pixels. */
export function outputSize(width: number, height: number, edit: XImageEdit): { width: number; height: number } {
    const frame = turnedSize(width, height, edit.turns);

    return { width: Math.max(1, Math.round(frame.width * edit.crop.width)), height: Math.max(1, Math.round(frame.height * edit.crop.height)) };
}

/** Makes the edited picture at full size. Throws when the picture is from a site that does not allow it. */
export function renderEdit(image: HTMLImageElement, edit: XImageEdit, type: string): Promise<Blob> {
    const natural = { width: image.naturalWidth, height: image.naturalHeight };
    const size = outputSize(natural.width, natural.height, edit);
    const frame = turnedSize(natural.width, natural.height, edit.turns);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;

    canvas.width = size.width;
    canvas.height = size.height;
    context.imageSmoothingQuality = 'high';
    context.translate(-Math.round(frame.width * edit.crop.x), -Math.round(frame.height * edit.crop.y));
    drawFrame(context, image, natural, edit, 1);

    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made.'))), type, 0.92));
}
