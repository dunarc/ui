import type { Component } from 'vue';

/** Project-wide component defaults. This file is yours: edit it freely. */
export const xConfig = {
    /** dots, ring, spokes, bars, pulse or bounce */
    loader: 'dots',
    /** Two-letter code. Phone inputs start here, and country lists show it first. */
    country: 'US',
    /** Three-letter code used by money inputs and amounts. */
    currency: 'USD',
    /** What links inside the app render: 'a', Inertia's Link or RouterLink. */
    link: 'a' as string | Component,
    /** Shown by XAppLogo. Without files it writes the name. `dark` is the version for dark mode. */
    name: 'Your app',
    logo: { light: '', dark: '' },
} as const;
