import type { Component } from 'vue';
import { RouterLink } from 'vue-router';

/** The site's own copy of registry/x/config.ts. */
export const xConfig = {
    loader: 'dots',
    country: 'NG',
    currency: 'USD',
    link: RouterLink as string | Component,
    name: 'Dunarc UI',
    logo: { light: '', dark: '' },
} as const;
