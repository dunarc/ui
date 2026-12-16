import type { Component } from 'vue';
import type { XDatePreset } from '@/components/x/date-picker';

export type XFilterDatePreset = XDatePreset | 'custom';

/** Days as 2026-12-06. */
export type XFilterDateValue = { preset: XFilterDatePreset; start: string; end: string };

export type XFilterOption = {
    value: string | number;
    label: string;
    /** How many items match. */
    count?: number;
    /** A dot before the label, such as a status colour. Any CSS colour. */
    color?: string;
};

type FilterBase = {
    /** Where the value goes in the model, and the query parameter on the server. */
    key: string;
    label: string;
    icon?: Component;
};

/** The same filters XTable takes, so one list can drive both. */
export type XFilter =
    /** One choice. */
    | (FilterBase & { type: 'select' | 'pills'; options: XFilterOption[] })
    /** Several choices. For `swatch`, each option value is a CSS colour. */
    | (FilterBase & { type: 'multiselect' | 'checkbox' | 'swatch'; options: XFilterOption[] })
    | (FilterBase & { type: 'date'; presets?: XFilterDatePreset[] });

export type XFilterValue = string | number | (string | number)[] | XFilterDateValue | null;
export type XFilterValues = Record<string, XFilterValue>;
