import { datePresetLabels, datePresetRange } from '@/components/x/date-picker';
import type { XFilter, XFilterDatePreset, XFilterDateValue, XFilterOption, XFilterValue } from './types';

export const datePresetNames: Record<XFilterDatePreset, string> = { ...datePresetLabels, custom: 'Custom dates' };

export const defaultDatePresets: XFilterDatePreset[] = ['last-7-days', 'last-30-days', 'this-month', 'custom'];

export function isDateValue(value: unknown): value is XFilterDateValue {
    return typeof value === 'object' && value !== null && 'preset' in value;
}

export function isSet(value: XFilterValue | undefined): value is NonNullable<XFilterValue> {
    return value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
}

export function isMultiple(filter: XFilter): boolean {
    return filter.type === 'multiselect' || filter.type === 'checkbox' || filter.type === 'swatch';
}

/** First and last day of a preset. Custom starts as today, until days are picked. */
export function presetValue(preset: XFilterDatePreset, now = new Date()): XFilterDateValue {
    return { preset, ...datePresetRange(preset === 'custom' ? 'today' : preset, now) };
}

const sameYear = (a: string, b: string) => a.slice(0, 4) === b.slice(0, 4);

function day(value: string, withYear: boolean): string {
    const [year, month, date] = value.split('-').map(Number);

    return new Date(year!, month! - 1, date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
}

/** 1 Dec – 15 Dec 2026, or one day on its own. */
export function dayRange(start: string, end: string): string {
    if (start === end) return day(start, true);

    return `${day(start, !sameYear(start, end))} – ${day(end, true)}`;
}

export function chosenOptions(filter: XFilter, value: XFilterValue | undefined): XFilterOption[] {
    if (filter.type === 'date' || !isSet(value)) return [];
    const wanted = [value].flat();

    return filter.options.filter((option) => wanted.includes(option.value as never));
}

/** The joining words: "is", "is any of", "in" or "between". */
export function operatorText(filter: XFilter, value: XFilterValue | undefined): string {
    if (filter.type === 'date') return isDateValue(value) && value.preset === 'custom' ? 'between' : 'in';

    return isMultiple(filter) && Array.isArray(value) && value.length > 1 ? 'is any of' : 'is';
}

/** What the chip shows for its value: two names at most, then a count of the rest. */
export function valueText(filter: XFilter, value: XFilterValue | undefined): string {
    if (filter.type === 'date') {
        if (!isDateValue(value)) return '';

        return value.preset === 'custom' ? dayRange(value.start, value.end) : datePresetNames[value.preset];
    }

    const names = chosenOptions(filter, value).map((option) => option.label);

    return names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ');
}
