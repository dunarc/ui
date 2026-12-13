import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
// Every component uses cn(), so this puts the project's motion setting on the page whatever is installed.
import './motion';

/** Teaches tailwind-merge the theme's own sizes, so `class="h-10"` replaces `h-control`. */
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            spacing: ['control', 'control-xs', 'control-sm', 'control-lg', 'control-x', 'control-icon', 'control-inset'],
            radius: ['card', 'pill', 'button', 'button-xs'],
        },
    },
});

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
