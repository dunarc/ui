import type { Component } from 'vue';
import type { XOption } from '@/components/x/combobox';

export type XCommandItem = XOption & {
    icon?: Component;
    /** Opens this page when chosen. */
    href?: string;
    /** Keys shown on the right, such as ['G', 'I']. */
    shortcut?: string[];
};
