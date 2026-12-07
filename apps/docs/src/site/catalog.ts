import { Bell, Compass, LayoutGrid, PanelRight, Rows3, TextCursorInput } from '@lucide/vue';
import type { Component } from 'vue';
import registry from '../../../../registry/registry.json';

const icons: Record<string, Component> = {
    'Form fields': TextCursorInput,
    'Data display': Rows3,
    'Feedback and status': Bell,
    Overlays: PanelRight,
    Navigation: Compass,
    'Layout and type': LayoutGrid,
};

const titleOf = (name: string) => {
    const words = name.replaceAll('-', ' ').replace(/\b(otp|kpi)\b/g, (word) => word.toUpperCase());

    return words.charAt(0).toUpperCase() + words.slice(1);
};

export const components = registry.items
    .filter((item) => item.name !== 'core')
    .map(({ name, description, category }) => ({ name, description, category, title: titleOf(name), href: `/components/${name}` }));

export const categories = Object.entries(icons).map(([title, icon]) => ({
    title,
    icon,
    id: title.toLowerCase().replaceAll(' ', '-'),
    href: `/components#${title.toLowerCase().replaceAll(' ', '-')}`,
    count: components.filter((component) => component.category === title).length,
}));

const inGroup = (title: string) => components.filter((component) => component.category === title);

/** Pages of the "Start" group, in reading order. */
export const docsPages = [
    { title: 'Get started', href: '/docs' },
    { title: 'Themes', href: '/docs/themes' },
    { title: 'Project settings', href: '/docs/settings' },
    { title: 'Forms and validation', href: '/docs/forms' },
    { title: 'Using it with AI', href: '/docs/ai' },
    { title: 'Updating', href: '/docs/updating' },
];

/** Every page in the side menu. "Previous" and "next" follow the same order. */
export const menu = [
    { title: 'Start', pages: docsPages },
    ...['Overlays', 'Navigation', 'Form fields', 'Data display', 'Feedback and status', 'Layout and type'].map((title) => ({ title, pages: inGroup(title).map((component) => ({ title: component.title, href: component.href })) })),
];

/** The groups as they appear on the components page. */
export const sections = ['Overlays', 'Form fields', 'Navigation', 'Data display', 'Feedback and status', 'Layout and type'].map((title) => ({ ...categories.find((category) => category.title === title)!, components: inGroup(title) }));
