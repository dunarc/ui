import type { Component } from 'vue';

export type XTableColumn<T> = {
    /** Property to show. Also names the slot: cell-<key>. */
    key: string;
    label: string;
    /** CSS width, such as 8rem. Other columns share the rest. */
    width?: string;
    align?: 'start' | 'center' | 'end';
    /** Off by default, because in server mode the backend has to support it. */
    sortable?: boolean;
    /** False keeps the column out of the show and hide menu. */
    hideable?: boolean;
    /** False leaves it out of the details shown on phones. */
    mobile?: boolean;
    /** When the value is not at row[key]. */
    accessor?: (row: T) => unknown;
    format?: (value: unknown, row: T) => string;
};

export type XTableSort = { key: string; direction: 'asc' | 'desc' };

export type XTableDatePreset = 'today' | 'last-7-days' | 'last-30-days' | 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'this-year' | 'last-year' | 'custom';

/** Days as 2026-12-06. */
export type XTableDateValue = { preset: XTableDatePreset; start: string; end: string };

export type XTableFilterOption = { value: string | number; label: string; /** How many rows match. */ count?: number; /** A dot before the label in filter chips, such as a status colour. */ color?: string };

type FilterBase<T> = {
    /** Property to filter, and the query parameter in server mode. */
    key: string;
    label: string;
    /** Shown in filter chips. */
    icon?: Component;
    /** Client mode, when the value is not at row[key]. */
    accessor?: (row: T) => unknown;
};

export type XTableFilter<T> =
    /** One choice: `select` is a dropdown, `pills` shows them all. */
    | (FilterBase<T> & { type: 'select' | 'pills'; options: XTableFilterOption[] })
    /** Several choices. For `swatch`, each option value is a CSS colour. */
    | (FilterBase<T> & { type: 'multiselect' | 'checkbox' | 'swatch'; options: XTableFilterOption[] })
    | (FilterBase<T> & { type: 'date'; presets?: XTableDatePreset[] });

export type XTableFilterValue = string | number | (string | number)[] | XTableDateValue | null;
export type XTableFilterValues = Record<string, XTableFilterValue>;

/** Query parameters for the backend. */
export type XTableQuery = Record<string, string | number | (string | number)[]>;

/** Spread these into an Inertia visit. Elsewhere, call onStart and onFinish yourself. */
export type XTableVisit = { preserveState: true; preserveScroll: true; replace: true; onStart: () => void; onFinish: () => void };

/** The part of Laravel's paginator that the table reads. */
export type XTableMeta = { current_page: number; last_page: number; per_page: number; total: number };

export type XTableOptions<T> = {
    /** Unique name. Hidden columns are remembered under it. */
    id: string;
    columns: XTableColumn<T>[];
    /** Property that identifies a row. Default id. */
    rowKey?: string;
    /** False hides the search box. `keys` limits what client mode searches. */
    search?: false | { placeholder?: string; keys?: string[] };
    filters?: XTableFilter<T>[];
    sort?: XTableSort;
    /** False shows every row. */
    pagination?: false | { perPage?: number; perPageOptions?: number[]; style?: 'pages' | 'simple' | 'load-more' };
    selectable?: boolean;
    /** Adds an open and close button to each row, for the row-detail slot. */
    expandable?: boolean;
    /** Rows emit row-click. For a page, use rowHref. */
    clickable?: boolean;
    rowHref?: (row: T) => string;
    /** Column that stands for the row on phones. Default is the first. */
    mobileKey?: string;
    groupBy?: { by: (row: T) => string; label?: (key: string, rows: T[]) => string; /** Group keys in order. Others follow. */ order?: string[] };
    /** Server mode. Runs when the search, filters, sort or page change. */
    onQuery?: (query: XTableQuery, visit: XTableVisit) => void;
    /** Server mode. The current query parameters, so a reload keeps the filters. */
    query?: object;
    /** Server mode. Counts the rows for filters that are not applied yet. */
    countFilters?: (query: XTableQuery) => Promise<number>;
};
