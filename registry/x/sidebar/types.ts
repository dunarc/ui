import type { Component } from 'vue';

export type XNavItem = {
    label: string;
    href?: string;
    icon?: Component;
    /** Small number or word after the label. */
    badge?: string | number;
    /** Opens a new tab. */
    external?: boolean;
    /** Links shown under this one. */
    children?: XNavItem[];
};

export type XNavGroup = { label?: string; items: XNavItem[] };
