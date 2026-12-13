import type { Component } from 'vue';

/** The last item is the current page. */
export type XBreadcrumbItem = {
    title: string;
    href?: string;
    icon?: Component;
    /** Shows only the icon. The title is still read by screen readers. */
    iconOnly?: boolean;
};
