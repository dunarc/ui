import { Bell, BookOpen, Compass, InputCursor, Layers, LayoutGrid, Messages, PanelRight, Rocket, Rows, Sparkles, Wand } from '@dunarc/icons';
import type { Component } from 'vue';
import registry from '../../../../registry/registry.json' with { type: 'json' };
import { installNames, installPath, installs } from '../docs/installs.ts';
import { titleOf } from './title.ts';

/** A titled part of a side menu. */
export type MenuGroup = { title: string; icon: Component; pages: { title: string; href: string }[] };

const icons: Record<string, Component> = {
    'Form fields': InputCursor,
    'Data display': Rows,
    'Feedback and status': Bell,
    Overlays: PanelRight,
    Navigation: Compass,
    'Layout and type': LayoutGrid,
    AI: Sparkles,
    'AI elements': Messages,
    Effects: Wand,
    Backgrounds: Layers,
};

export const components = registry.items
    .filter((item) => item.category !== 'Core')
    .map(({ name, description, category }) => ({ name, description, category, title: titleOf(name), href: `/components/${name}` }));

export const categories = Object.entries(icons).map(([title, icon]) => ({
    title,
    icon,
    id: title.toLowerCase().replaceAll(' ', '-'),
    href: `/components#${title.toLowerCase().replaceAll(' ', '-')}`,
    count: components.filter((component) => component.category === title).length,
}));

const inGroup = (title: string) => components.filter((component) => component.category === title);

/** Pages of the "Guides" group, in reading order. */
export const guidePages = [
    { title: 'Themes', href: '/docs/themes' },
    { title: 'Project settings', href: '/docs/settings' },
    { title: 'Icons', href: '/docs/icons' },
    { title: 'Forms and validation', href: '/docs/forms' },
    { title: 'Patterns', href: '/docs/patterns' },
    { title: 'AI skills', href: '/docs/skills' },
    { title: 'MCP server', href: '/docs/mcp' },
    { title: 'Updating', href: '/docs/updating' },
];

/** Every page in the side menu. "Previous" and "next" follow the same order. */
export const menu: MenuGroup[] = [
    { title: 'Start', icon: Rocket, pages: [{ title: 'Get started', href: '/docs' }, ...installNames.map((name) => ({ title: installs[name], href: installPath(name) }))] },
    { title: 'Guides', icon: BookOpen, pages: guidePages },
    ...['Overlays', 'Navigation', 'Form fields', 'Data display', 'Feedback and status', 'AI', 'AI elements', 'Effects', 'Backgrounds', 'Layout and type'].map((title) => ({
        title,
        icon: icons[title]!,
        pages: inGroup(title).map((component) => ({ title: component.title, href: component.href })),
    })),
];

/** The groups as they appear on the components page. */
export const sections = ['Overlays', 'Form fields', 'Navigation', 'Data display', 'Feedback and status', 'AI', 'AI elements', 'Effects', 'Backgrounds', 'Layout and type'].map((title) => ({ ...categories.find((category) => category.title === title)!, components: inGroup(title) }));
