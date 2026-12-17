import type { Component } from 'vue';

export type { XNavGroup, XNavItem } from '@/components/x/nav-menu';

/** A tab in the bar along the bottom of phones. */
export type XSidebarTab = {
    label: string;
    href?: string;
    icon?: Component;
    /** A person's picture in place of the icon, such as for "You". */
    avatar?: { name: string; src?: string | null };
    /** The large button in the middle, such as New project. Its label is read out, not shown. */
    primary?: boolean;
    /** Opens the side menu, with the footer, such as for "You". */
    menu?: boolean;
};
