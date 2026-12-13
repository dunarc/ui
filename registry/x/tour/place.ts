import type { XTourPlacement } from './types';

export type Box = { x: number; y: number; width: number; height: number };
export type Side = 'top' | 'bottom' | 'left' | 'right';
/** Where the card goes, and how far along its edge the arrow sits. */
export type Placed = { side: Side; x: number; y: number; arrow: number };

const order: Side[] = ['bottom', 'top', 'right', 'left'];

/** Puts the card beside the cutout on the side asked for, or the first side it fits, then keeps it on screen. */
export function placeCard(hole: Box, card: { width: number; height: number }, screen: { width: number; height: number }, placement: XTourPlacement = 'auto', gap = 14, margin = 8): Placed {
    const room: Record<Side, number> = {
        top: hole.y - gap - margin,
        bottom: screen.height - (hole.y + hole.height) - gap - margin,
        left: hole.x - gap - margin,
        right: screen.width - (hole.x + hole.width) - gap - margin,
    };
    const fits = (side: Side) => room[side] >= (side === 'top' || side === 'bottom' ? card.height : card.width);
    const wanted = placement === 'auto' ? order : [placement, ...order.filter((side) => side !== placement)];
    const side = wanted.find(fits) ?? order.reduce((best, next) => (room[next] > room[best] ? next : best));
    const clamp = (value: number, size: number, limit: number) => Math.min(Math.max(value, margin), Math.max(margin, limit - size - margin));

    if (side === 'top' || side === 'bottom') {
        const x = clamp(hole.x + hole.width / 2 - card.width / 2, card.width, screen.width);
        const y = side === 'bottom' ? hole.y + hole.height + gap : hole.y - gap - card.height;

        return { side, x, y: clamp(y, card.height, screen.height), arrow: Math.min(Math.max(hole.x + hole.width / 2 - x, 20), card.width - 20) };
    }

    const y = clamp(hole.y + hole.height / 2 - card.height / 2, card.height, screen.height);
    const x = side === 'right' ? hole.x + hole.width + gap : hole.x - gap - card.width;

    return { side, x: clamp(x, card.width, screen.width), y, arrow: Math.min(Math.max(hole.y + hole.height / 2 - y, 20), card.height - 20) };
}

/** The dimmed layer: the whole screen, with a rounded hole cut out (even-odd fill). No hole without a box. */
export function dimPath(screen: { width: number; height: number }, hole?: Box, radius = 12): string {
    const outside = `M0 0H${screen.width}V${screen.height}H0Z`;

    return hole ? `${outside} ${roundedRect(hole, radius)}` : outside;
}

export function roundedRect({ x, y, width, height }: Box, radius: number): string {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));

    return `M${x + r} ${y}H${x + width - r}A${r} ${r} 0 0 1 ${x + width} ${y + r}V${y + height - r}A${r} ${r} 0 0 1 ${x + width - r} ${y + height}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + height - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/** The cutout around an element: its box plus padding, with its own corner grown by the padding unless a radius is given. */
export function holeOf(element: Element, padding = 8, radius?: number): { box: Box; radius: number } {
    const rect = element.getBoundingClientRect();
    const corner = radius ?? Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) + padding;

    return { box: { x: rect.left - padding, y: rect.top - padding, width: rect.width + padding * 2, height: rect.height + padding * 2 }, radius: Number.isNaN(corner) ? padding + 4 : corner };
}

/** Moves from one box to the next, for the glide between steps. */
export function between(from: Box, to: Box, progress: number): Box {
    const mix = (a: number, b: number) => a + (b - a) * progress;

    return { x: mix(from.x, to.x), y: mix(from.y, to.y), width: mix(from.width, to.width), height: mix(from.height, to.height) };
}

function find(target: string | Element | (() => Element | null | undefined) | undefined): Element | null {
    if (!target || typeof document === 'undefined') {
        return null;
    }

    const element = typeof target === 'string' ? document.querySelector(target) : typeof target === 'function' ? (target() ?? null) : target;

    return element?.isConnected ? element : null;
}

const onScreen = (element: Element | null) => !!element && element.getClientRects().length > 0;

/** Finds the element a step points at, now. One that is there but hidden, such as a menu only shown on wide screens, counts as missing. */
export function resolveTarget(target: Parameters<typeof find>[0]): Element | null {
    const element = find(target);

    return onScreen(element) ? element : null;
}

/** Waits for the element to appear, up to `timeout` milliseconds. Resolves to null if it never comes, or when `cancelled` says so. */
export function waitForTarget(target: Parameters<typeof resolveTarget>[0], timeout: number, cancelled: () => boolean = () => false): Promise<Element | null> {
    const found = resolveTarget(target);

    if (found || timeout <= 0) {
        return Promise.resolve(found);
    }

    return new Promise((resolve) => {
        const observer = new MutationObserver(check);
        // An element that is there but hidden rarely shows up later, so it gets a short wait.
        const timer = setTimeout(() => finish(null), find(target) ? Math.min(timeout, 500) : timeout);

        function finish(element: Element | null): void {
            observer.disconnect();
            clearTimeout(timer);
            resolve(element);
        }

        function check(): void {
            const element = resolveTarget(target);

            if (element || cancelled()) {
                finish(element);
            }
        }

        observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    });
}
