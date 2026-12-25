import type { Component } from 'vue';
import type { XTone } from '@/components/x/lib/tone';

export type XTabsItem = {
    value: string;
    label: string;
    icon?: Component;
    /** Small number after the label. */
    count?: number;
    /** Fills the count with a colour, such as `primary` for new mentions. */
    countTone?: XTone;
    disabled?: boolean;
    /** Shown in a tooltip, such as why the tab is disabled. Screen readers hear it with the tab. */
    hint?: string;
};
