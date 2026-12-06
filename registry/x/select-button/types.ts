import type { Component } from 'vue';

export type XSelectButtonValue = string | number | boolean;

export type XSelectButtonOption = {
    value: XSelectButtonValue;
    label: string;
    icon?: Component;
    /** Show only the icon. The label is still read by screen readers. */
    iconOnly?: boolean;
    disabled?: boolean;
};
