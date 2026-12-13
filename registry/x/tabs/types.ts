import type { Component } from 'vue';

export type XTabsItem = {
    value: string;
    label: string;
    icon?: Component;
    /** Small number after the label. */
    count?: number;
    disabled?: boolean;
    /** Shown in a tooltip, such as why the tab is disabled. Screen readers hear it with the tab. */
    hint?: string;
};
