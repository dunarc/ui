import { xConfig } from '@/components/x/config';
import type { XMotion } from './define-config';

/**
 * Puts the project's motion on <html>, where base.css turns it into timings.
 * An attribute already there wins, so a server-rendered page can set it before the scripts run.
 */
if (typeof document !== 'undefined' && !document.documentElement.dataset.motion) {
    document.documentElement.dataset.motion = xConfig.motion;
}

function read(element: Element | null | undefined, property: string): string {
    if (typeof window === 'undefined') {
        return '';
    }

    return getComputedStyle(element ?? document.documentElement).getPropertyValue(property).trim();
}

/** The motion that applies to an element: its own data-motion or the page's, and none when the visitor asks for reduced motion. */
export function motionOf(element?: Element | null): XMotion {
    const value = read(element, '--x-motion');

    return value === 'none' || value === 'full' ? value : 'subtle';
}

/** One of the --x-motion-* timings in milliseconds, such as motionTime(el, 'duration-slow'). */
export function motionTime(element: Element | null | undefined, name: 'duration-fast' | 'duration' | 'duration-slow' | 'fade' | 'spring-duration'): number {
    const value = read(element, `--x-motion-${name}`);
    const number = Number.parseFloat(value);

    if (Number.isNaN(number)) {
        return 0;
    }

    return value.endsWith('ms') ? number : value.endsWith('s') ? number * 1000 : number;
}

/** A spring for motion-v that follows the motion setting: { visualDuration, bounce }, or no movement at all. */
export function motionSpring(element?: Element | null, slower = 1): { type: 'spring'; visualDuration: number; bounce: number } {
    return { type: 'spring', visualDuration: (motionTime(element, 'spring-duration') / 1000) * 0.6 * slower, bounce: Number.parseFloat(read(element, '--x-motion-bounce')) || 0 };
}
