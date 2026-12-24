import type { Component } from 'vue';
import type { XTone } from '@/components/x/lib/tone';

export type XNavItem = {
    label: string;
    href?: string;
    icon?: Component;
    /** A small square in this colour in place of an icon, such as a project's own colour. */
    color?: string;
    /** A small round dot in this colour in place of an icon, such as how urgent a list is. */
    dot?: string;
    /** Small number or word after the label. */
    badge?: string | number;
    /** Colour of the badge. */
    badgeTone?: XTone;
    /** Opens a new tab. */
    external?: boolean;
    /** Links shown under this one. They can have children of their own. */
    children?: XNavItem[];
};

export type XNavGroup = { label?: string; items: XNavItem[] };

export type XNavIndicator = 'line' | 'dots' | 'curve' | 'arrow' | 'hook';
