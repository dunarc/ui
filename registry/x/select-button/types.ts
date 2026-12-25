import type { Component } from 'vue';

export type XSelectButtonValue = string | number | boolean;

export type XSelectButtonOption = {
    value: XSelectButtonValue;
    label: string;
    icon?: Component;
    /** Show only the icon. The label is still read by screen readers. */
    iconOnly?: boolean;
    /** A small number after the label, such as how many items the choice shows. */
    count?: number;
    disabled?: boolean;
};
