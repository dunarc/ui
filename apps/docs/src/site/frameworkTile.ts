import type { Component } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import type { Install } from '../docs/installs';
import { AstroIcon, LaravelIcon, NuxtIcon, ViteIcon, VueIcon } from './productIcons';

export const frameworkIcons: Record<Install, Component> = { laravel: LaravelIcon, vite: ViteIcon, nuxt: NuxtIcon, astro: AstroIcon, manual: VueIcon };

/** A logo with its name below. */
export const tileClass = [
    'flex flex-col items-center justify-center gap-3 rounded-[1.25rem] border border-transparent bg-muted text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
    'aria-[current=page]:border-foreground aria-[current=page]:text-foreground data-[state=checked]:border-foreground data-[state=checked]:text-foreground',
    focusClass,
];
