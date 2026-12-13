import type { Options } from 'canvas-confetti';
import { motionOf } from '@/components/x/lib/motion';

export type XConfettiOptions = Options & {
    /** Emoji or short text to throw instead of paper, such as '🎉' or ['🦄', '🌈']. */
    emoji?: string | string[];
};

/** The chart colours, which already work in light and dark. */
function themeColors(): string[] {
    const style = getComputedStyle(document.documentElement);

    return [1, 2, 3, 4, 5, 6, 7, 8].map((index) => style.getPropertyValue(`--chart-${index}`).trim()).filter(Boolean);
}

const canCelebrate = () => typeof window !== 'undefined' && motionOf() !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Loaded on first use, so pages that never celebrate do not download it. */
const load = () => import('canvas-confetti').then((module) => module.default);

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * Confetti for a moment of success, such as a finished order. Nothing fires with motion off or reduced motion.
 * fire() bursts from the middle of the screen, fireFrom(element) from an element, such as the button that was pressed.
 * fireworks() and sideCannons() keep going for a few seconds, for a bigger moment.
 */
export function useXConfetti() {
    async function fire({ emoji, ...options }: XConfettiOptions = {}): Promise<void> {
        if (!canCelebrate()) {
            return;
        }

        const confetti = await load();
        const text = emoji === undefined ? [] : [emoji].flat();
        // Emoji are drawn from text at this size, and keep their own colours.
        const scalar = options.scalar ?? 2;
        const shapes = text.length ? { shapes: text.map((item) => confetti.shapeFromText({ text: item, scalar })), scalar, flat: true } : {};

        await confetti({ particleCount: 90, spread: 70, startVelocity: 38, ticks: 220, colors: themeColors(), disableForReducedMotion: true, zIndex: 100, ...shapes, ...options });
    }

    /** Takes an element, or an event's currentTarget as it is. */
    function fireFrom(element: EventTarget | null | undefined, options: XConfettiOptions = {}): Promise<void> {
        const box = element instanceof Element ? element.getBoundingClientRect() : undefined;
        const origin = box ? { x: (box.left + box.width / 2) / innerWidth, y: (box.top + box.height / 2) / innerHeight } : undefined;

        return fire({ particleCount: 50, spread: 60, startVelocity: 28, origin, ...options });
    }

    /** Bursts at random places in the upper half of the screen, for `seconds`. */
    async function fireworks(seconds = 3, options: XConfettiOptions = {}): Promise<void> {
        const end = Date.now() + seconds * 1000;

        while (canCelebrate() && Date.now() < end) {
            const left = (end - Date.now()) / (seconds * 1000);
            const shot = { particleCount: Math.round(40 * left) + 10, spread: 360, startVelocity: 30, ticks: 60, gravity: 0.9, ...options };

            void fire({ ...shot, origin: { x: 0.1 + Math.random() * 0.25, y: Math.random() * 0.4 } });
            void fire({ ...shot, origin: { x: 0.65 + Math.random() * 0.25, y: Math.random() * 0.4 } });
            await wait(250);
        }
    }

    /** Two streams from the bottom corners towards the middle, for `seconds`. */
    async function sideCannons(seconds = 2, options: XConfettiOptions = {}): Promise<void> {
        const end = Date.now() + seconds * 1000;

        while (canCelebrate() && Date.now() < end) {
            const shot = { particleCount: 3, spread: 55, startVelocity: 60, ...options };

            void fire({ ...shot, angle: 60, origin: { x: 0, y: 0.6 } });
            void fire({ ...shot, angle: 120, origin: { x: 1, y: 0.6 } });
            await wait(16);
        }
    }

    return { fire, fireFrom, fireworks, sideCannons };
}
