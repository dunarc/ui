import { Palette, Server, Shapes, Sparkles } from '@dunarc/icons';
import type { Component } from 'vue';
import { components } from './catalog';

/** How many icons @dunarc/icons has. Written here because counting them would load every icon with the header. products.test.ts checks it. */
export const iconCount = 1050;

export type Product = { title: string; text: string; href: string; icon: Component; count?: string };

/** The products without a picture of their own in the menu. */
export const products = {
    icons: { title: 'Icons', text: 'One set, one line weight', href: '/icons', icon: Shapes, count: iconCount.toLocaleString('en-GB') },
    create: { title: 'Create', text: 'Design your own theme', href: '/create', icon: Palette },
    mcp: { title: 'MCP server', text: 'Your coding agent finds the parts', href: '/docs/mcp', icon: Server },
    skills: { title: 'AI skills', text: 'Teach your AI tool the library', href: '/docs/skills', icon: Sparkles },
} satisfies Record<string, Product>;

/** The newest thing in the library, at the bottom of the menu. Change it with each release. */
export const latest = { text: 'Video player, audio player and playlist', href: components.find((component) => component.name === 'video-player')!.href };
