import type { XDateRange } from './dates';

/** Ranges counted back from today. Weeks start on Monday. */
export type XDatePreset = 'today' | 'last-7-days' | 'last-30-days' | 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'this-year' | 'last-year';

/** A preset by name, or your own label and range. */
export type XDatePresetOption = XDatePreset | { label: string; range: () => XDateRange };

export const datePresetLabels: Record<XDatePreset, string> = {
    today: 'Today',
    'last-7-days': 'Last 7 days',
    'last-30-days': 'Last 30 days',
    'this-week': 'This week',
    'last-week': 'Last week',
    'this-month': 'This month',
    'last-month': 'Last month',
    'this-year': 'This year',
    'last-year': 'Last year',
};

/** What `presets` shows when it is just `true`. */
export const defaultDatePresets: XDatePreset[] = ['today', 'last-7-days', 'last-30-days', 'this-month', 'last-month'];

function iso(date: Date): string {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

/** First and last day of a preset, as 2026-12-06. */
export function datePresetRange(preset: XDatePreset, now = new Date()): XDateRange {
    const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
    const monday = day - ((now.getDay() + 6) % 7);
    const ranges: Record<XDatePreset, [Date, Date]> = {
        today: [now, now],
        'last-7-days': [new Date(year, month, day - 6), now],
        'last-30-days': [new Date(year, month, day - 29), now],
        'this-week': [new Date(year, month, monday), now],
        'last-week': [new Date(year, month, monday - 7), new Date(year, month, monday - 1)],
        'this-month': [new Date(year, month, 1), now],
        'last-month': [new Date(year, month - 1, 1), new Date(year, month, 0)],
        'this-year': [new Date(year, 0, 1), now],
        'last-year': [new Date(year - 1, 0, 1), new Date(year - 1, 11, 31)],
    };
    const [start, end] = ranges[preset];

    return { start: iso(start), end: iso(end) };
}

/** Turns the `presets` prop into labels and ranges. */
export function resolvePresets(presets: boolean | XDatePresetOption[] | undefined, now = new Date()): { label: string; range: XDateRange }[] {
    if (!presets) {
        return [];
    }

    return (presets === true ? defaultDatePresets : presets).map((option) =>
        typeof option === 'string' ? { label: datePresetLabels[option], range: datePresetRange(option, now) } : { label: option.label, range: option.range() },
    );
}

/** Days counted on from today, for a single date. Weeks start on Monday. */
export type XDayPreset = 'today' | 'tomorrow' | 'next-monday' | 'next-friday' | 'in-1-week' | 'in-2-weeks' | 'end-of-month';

/** A day preset by name, or your own label and day. */
export type XDayPresetOption = XDayPreset | { label: string; date: () => string };

export const dayPresetLabels: Record<XDayPreset, string> = {
    today: 'Today',
    tomorrow: 'Tomorrow',
    'next-monday': 'Next Monday',
    'next-friday': 'Next Friday',
    'in-1-week': 'In 1 week',
    'in-2-weeks': 'In 2 weeks',
    'end-of-month': 'End of month',
};

/** What `presets` shows for a single date when it is just `true`. */
export const defaultDayPresets: XDayPreset[] = ['today', 'tomorrow', 'next-friday', 'in-2-weeks', 'end-of-month'];

/** The day a preset falls on, as 2026-12-06. "Next Friday" on a Friday is a week away. */
export function dayPresetDate(preset: XDayPreset, now = new Date()): string {
    const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
    const ahead = (weekday: number) => ((weekday - now.getDay() + 6) % 7) + 1;
    const days: Record<XDayPreset, Date> = {
        today: now,
        tomorrow: new Date(year, month, day + 1),
        'next-monday': new Date(year, month, day + ahead(1)),
        'next-friday': new Date(year, month, day + ahead(5)),
        'in-1-week': new Date(year, month, day + 7),
        'in-2-weeks': new Date(year, month, day + 14),
        'end-of-month': new Date(year, month + 1, 0),
    };

    return iso(days[preset]);
}

/** Turns the `presets` prop of a single date into labels and days. */
export function resolveDayPresets(presets: boolean | XDayPresetOption[] | undefined, now = new Date()): { label: string; date: string }[] {
    if (!presets) {
        return [];
    }

    return (presets === true ? defaultDayPresets : presets).map((option) =>
        typeof option === 'string' ? { label: dayPresetLabels[option], date: dayPresetDate(option, now) } : { label: option.label, date: option.date() },
    );
}
