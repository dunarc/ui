import type { Component } from 'vue';

export type XRadioOption = {
    value: string | number;
    label: string;
    description?: string;
    disabled?: boolean;
    /** Shown by XRadioCards. */
    icon?: Component;
};
