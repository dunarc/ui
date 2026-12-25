import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { Ref } from 'vue';
import { motionOf } from './motion';

/** Where a background stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
export type XBackgroundFade = 'none' | 'center' | 'edges' | 'top' | 'bottom';

/**
 * A soft area in the middle drawn in the page's own colour over the pattern and under the content, so text on
 * top is easy to read while the pattern still shows all around it.
 */
export const scrimClass = "after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(ellipse_35%_50%_at_center,var(--color-background)_55%,transparent_100%)] after:content-['']";

/** The layer every background is: it fills its section, sits behind the content, and never takes a click. */
export const backgroundClass = 'pointer-events-none absolute inset-0 -z-10 overflow-hidden';

export const fadeClasses: Record<XBackgroundFade, string> = {
    none: '',
    center: '[mask-image:radial-gradient(ellipse_60%_65%_at_center,black_30%,transparent_100%)]',
    edges: '[mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent),linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]',
    top: '[mask-image:linear-gradient(to_bottom,black,transparent_85%)]',
    bottom: '[mask-image:linear-gradient(to_top,black,transparent_85%)]',
};

/** The same random numbers every time, so a page rendered on the server matches the one in the browser. */
export function seeded(seed = 1): () => number {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** The element's text colour, which the canvas backgrounds draw in. It changes with the theme. */
export function colorOf(element: Element | null | undefined): string {
    return element ? getComputedStyle(element).color : 'currentColor';
}

/**
 * Runs `frame` on every screen refresh while the background is on screen, the tab is open and motion is on.
 * `frame` gets the seconds since the last one, so the speed is the same on a 60 Hz and a 120 Hz screen.
 * With the motion setting at none, or reduced motion, it runs once as a still frame, and again when the theme or size changes.
 */
export function useBackgroundLoop(root: Ref<HTMLElement | null | undefined>, frame: (seconds: number, still: boolean) => void): { still: Ref<boolean>; redraw: () => void } {
    const still = ref(false);
    let handle = 0;
    let last = 0;
    let onScreen = true;
    let observer: IntersectionObserver | undefined;
    let theme: MutationObserver | undefined;
    let sizes: ResizeObserver | undefined;

    const tick = (time: number) => {
        const seconds = last ? Math.min((time - last) / 1000, 0.1) : 0;

        last = time;
        frame(seconds, false);
        handle = requestAnimationFrame(tick);
    };

    const stop = () => {
        cancelAnimationFrame(handle);
        handle = 0;
        last = 0;
    };

    const redraw = () => {
        if (!root.value) {
            return;
        }

        still.value = motionOf(root.value) === 'none';

        if (still.value || !onScreen || document.hidden) {
            stop();
            frame(0, true);
        } else if (!handle) {
            handle = requestAnimationFrame(tick);
        }
    };

    onMounted(() => {
        observer = new IntersectionObserver(([entry]) => {
            onScreen = entry?.isIntersecting ?? true;
            redraw();
        });
        observer.observe(root.value!);
        // A theme switch changes the colours, and a motion switch starts or stops the movement.
        theme = new MutationObserver(redraw);
        theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-motion', 'style'] });
        sizes = new ResizeObserver(() => still.value && frame(0, true));
        sizes.observe(root.value!);
        document.addEventListener('visibilitychange', redraw);
        redraw();
    });

    onBeforeUnmount(() => {
        stop();
        observer?.disconnect();
        theme?.disconnect();
        sizes?.disconnect();
        document.removeEventListener('visibilitychange', redraw);
    });

    return { still, redraw };
}

/**
 * The pointer over the section the background sits in, in the background's own pixels.
 * It listens on the parent, so headings and buttons on top never block it.
 */
export function useBackgroundPointer(root: Ref<HTMLElement | null | undefined>, onPress?: (x: number, y: number) => void) {
    const pointer = reactive({ x: 0, y: 0, inside: false, moved: false });
    let parent: HTMLElement | null = null;

    const place = (event: PointerEvent) => {
        const box = root.value!.getBoundingClientRect();

        pointer.x = event.clientX - box.left;
        pointer.y = event.clientY - box.top;
    };
    const move = (event: PointerEvent) => {
        place(event);
        pointer.inside = true;
        pointer.moved = true;
    };
    const leave = () => {
        pointer.inside = false;
    };
    const press = (event: PointerEvent) => {
        place(event);
        onPress?.(pointer.x, pointer.y);
    };

    onMounted(() => {
        parent = root.value?.parentElement ?? null;
        parent?.addEventListener('pointermove', move, { passive: true });
        parent?.addEventListener('pointerdown', press, { passive: true });
        parent?.addEventListener('pointerleave', leave);
    });

    onBeforeUnmount(() => {
        parent?.removeEventListener('pointermove', move);
        parent?.removeEventListener('pointerdown', press);
        parent?.removeEventListener('pointerleave', leave);
    });

    return pointer;
}

/**
 * Keeps a canvas the size of its background, at up to twice the screen's pixels, and calls `resize` with the new size.
 * A 2D canvas is scaled so you draw in CSS pixels. Pass `webgl` for a canvas that WebGL draws on.
 */
export function useBackgroundCanvas(
    root: Ref<HTMLElement | null | undefined>,
    canvas: Ref<HTMLCanvasElement | null | undefined>,
    resize: (width: number, height: number) => void,
    { webgl = false } = {},
) {
    const size = reactive({ width: 0, height: 0, ratio: 1 });
    let observer: ResizeObserver | undefined;

    const measure = () => {
        const element = canvas.value;

        if (!element || !root.value) {
            return;
        }

        const { width, height } = root.value.getBoundingClientRect();

        size.ratio = Math.min(window.devicePixelRatio || 1, 2);
        size.width = width;
        size.height = height;
        element.width = Math.max(1, Math.round(width * size.ratio));
        element.height = Math.max(1, Math.round(height * size.ratio));

        if (!webgl) {
            element.getContext('2d')?.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
        }

        resize(width, height);
    };

    onMounted(() => {
        observer = new ResizeObserver(measure);
        observer.observe(root.value!);
        measure();
    });

    onBeforeUnmount(() => observer?.disconnect());

    return size;
}

/** The background's size in CSS pixels, kept up to date. Zero until it is in the browser. */
export function useBackgroundSize(root: Ref<HTMLElement | null | undefined>) {
    const size = reactive({ width: 0, height: 0 });
    let observer: ResizeObserver | undefined;

    onMounted(() => {
        observer = new ResizeObserver(() => {
            const box = root.value!.getBoundingClientRect();

            size.width = box.width;
            size.height = box.height;
        });
        observer.observe(root.value!);
    });

    onBeforeUnmount(() => observer?.disconnect());

    return size;
}

let swatch: CanvasRenderingContext2D | null | undefined;

/** Any CSS colour, such as oklch() or color-mix(), as red, green and blue from 0 to 1 and its alpha. */
export function rgbaOf(color: string): [number, number, number, number] {
    swatch ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });

    if (!swatch) {
        return [0, 0, 0, 1];
    }

    swatch.clearRect(0, 0, 1, 1);
    swatch.fillStyle = color;
    swatch.fillRect(0, 0, 1, 1);

    const [r, g, b, a] = swatch.getImageData(0, 0, 1, 1).data;

    return [r! / 255, g! / 255, b! / 255, a! / 255];
}
