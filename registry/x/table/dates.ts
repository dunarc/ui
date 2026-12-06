import type { XTableDatePreset, XTableDateValue } from './types';

export const datePresets: Record<XTableDatePreset, string> = {
    today: 'Today',
    'last-7-days': 'Last 7 days',
    'last-30-days': 'Last 30 days',
    'this-week': 'This week',
    'last-week': 'Last week',
    'this-month': 'This month',
    'last-month': 'Last month',
    'this-year': 'This year',
    'last-year': 'Last year',
    custom: 'Custom dates',
};

export const defaultPresets: XTableDatePreset[] = ['last-7-days', 'last-30-days', 'this-month', 'custom'];

function iso(date: Date): string {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

/** First and last day of a preset. Weeks start on Monday. */
export function presetRange(preset: XTableDatePreset, now = new Date()): XTableDateValue {
    const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
    const monday = day - ((now.getDay() + 6) % 7);
    const ranges: Record<XTableDatePreset, [Date, Date]> = {
        today: [now, now],
        'last-7-days': [new Date(year, month, day - 6), now],
        'last-30-days': [new Date(year, month, day - 29), now],
        'this-week': [new Date(year, month, monday), now],
        'last-week': [new Date(year, month, monday - 7), new Date(year, month, monday - 1)],
        'this-month': [new Date(year, month, 1), now],
        'last-month': [new Date(year, month - 1, 1), new Date(year, month, 0)],
        'this-year': [new Date(year, 0, 1), now],
        'last-year': [new Date(year - 1, 0, 1), new Date(year - 1, 11, 31)],
        custom: [now, now],
    };
    const [start, end] = ranges[preset];

    return { preset, start: iso(start), end: iso(end) };
}
