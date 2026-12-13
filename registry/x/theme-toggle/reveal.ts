import { motionOf, motionTime } from '@/components/x/lib/motion';

export type XThemeReveal = 'circle' | 'slide' | 'fade' | 'none';

/**
 * Runs `change` as a view transition, so the new colours spread in a circle from `origin`, slide across from the left, or fade in.
 * Browsers without view transitions, reduced motion and `motion: 'none'` switch at once.
 */
export function revealTheme(change: () => void, origin: Element | null, reveal: XThemeReveal): void {
    const root = document.documentElement;

    if (reveal === 'none' || motionOf(origin) === 'none' || typeof document.startViewTransition !== 'function') {
        change();

        return;
    }

    root.dataset.themeReveal = reveal;

    const transition = document.startViewTransition(change);

    transition.finished.finally(() => delete root.dataset.themeReveal);

    if (reveal === 'slide') {
        // The new colours come in from the left edge, whichever way the theme changes.
        transition.ready.then(() =>
            root.animate(
                { clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] },
                { duration: motionTime(origin, 'duration-slow'), easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
            ),
        );
    }

    if (reveal !== 'circle') {
        return;
    }

    transition.ready.then(() => {
        const box = origin?.getBoundingClientRect();
        const x = box ? box.left + box.width / 2 : innerWidth / 2;
        const y = box ? box.top + box.height / 2 : 0;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

        root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: motionTime(origin, 'duration-slow'), easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        );
    });
}
