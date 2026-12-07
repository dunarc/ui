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
    href: `/components#${title.toLowerCase().replaceAll(' ', '-')}`,
    count: components.filter((component) => component.category === title).length,
}));
