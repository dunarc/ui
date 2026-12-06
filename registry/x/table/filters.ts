import { datePresets, presetRange } from './dates';
import type { XTableDatePreset, XTableDateValue, XTableFilter, XTableFilterValue, XTableFilterValues, XTableQuery } from './types';

export function isDateValue(value: unknown): value is XTableDateValue {
    return typeof value === 'object' && value !== null && 'preset' in value;
}

export function isSet(value: XTableFilterValue | undefined): value is NonNullable<XTableFilterValue> {
    return value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
}

/** A date becomes <key>_preset, <key>_from and <key>_to. */
export function filterQuery<T>(filters: XTableFilter<T>[], values: XTableFilterValues): XTableQuery {
    const query: XTableQuery = {};

    for (const { key } of filters) {
        const value = values[key];

        if (isDateValue(value)) {
            Object.assign(query, { [`${key}_preset`]: value.preset, [`${key}_from`]: value.start, [`${key}_to`]: value.end });
        } else if (isSet(value)) {
            query[key] = value;
        }
    }

    return query;
}

/** Reads the values back from query parameters, where everything is text. Unknown options are dropped. */
export function readFilters<T>(filters: XTableFilter<T>[], query: Record<string, unknown>): XTableFilterValues {
    const values: XTableFilterValues = {};

    for (const filter of filters) {
        if (filter.type === 'date') {
            const [preset, start, end] = ['preset', 'from', 'to'].map((part) => query[`${filter.key}_${part}`]);

            if (typeof preset === 'string' && preset in datePresets) {
                values[filter.key] = preset === 'custom' ? { preset, start: String(start ?? ''), end: String(end ?? '') } : presetRange(preset as XTableDatePreset);
            }

            continue;
        }

        const raw = query[filter.key];
        const wanted = (raw && typeof raw === 'object' ? Object.values(raw) : [raw]).map(String);
        const found = filter.options.filter((option) => wanted.includes(String(option.value))).map((option) => option.value);

        if (found.length > 0) {
            values[filter.key] = filter.type === 'select' || filter.type === 'pills' ? found[0]! : found;
        }
    }

    return values;
}

export type XTableActiveFilter = { key: string; label: string; without: XTableFilterValue };

const day = (value: string): string => {
    const [year, month, date] = value.split('-').map(Number);

    return new Date(year!, month! - 1, date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** One entry per chosen value, with what the filter becomes when it is removed. */
export function activeFilters<T>(filters: XTableFilter<T>[], values: XTableFilterValues): XTableActiveFilter[] {
    return filters.flatMap((filter): XTableActiveFilter[] => {
        const value = values[filter.key];

        if (!isSet(value)) {
            return [];
        }

        if (isDateValue(value)) {
            const text = value.preset === 'custom' ? `${day(value.start)} – ${day(value.end)}` : datePresets[value.preset];

            return [{ key: filter.key, label: `${filter.label}: ${text}`, without: null }];
        }

        const options = filter.type === 'date' ? [] : filter.options;

        return [value].flat().map((choice) => ({
            key: filter.key,
            label: `${filter.label}: ${options.find((option) => option.value === choice)?.label ?? choice}`,
            without: Array.isArray(value) ? value.filter((other) => other !== choice) : null,
        }));
    });
}
