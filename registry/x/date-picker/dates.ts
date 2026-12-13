import { CalendarDate, getLocalTimeZone, now, parseDate, type DateValue } from '@internationalized/date';

export type XDateMode = 'date' | 'datetime' | 'time' | 'range';
export type XDateRange = { start: string; end: string };
export type XDateValue = string | XDateRange | null;
export type XHourCycle = '12' | '24';

const pad = (value: number): string => String(value).padStart(2, '0');

const monthFormat = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });

export const monthNames = Array.from({ length: 12 }, (_, month) => monthFormat.format(Date.UTC(2026, month, 1)));

const longMonthFormat = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' });

export const longMonthNames = Array.from({ length: 12 }, (_, month) => longMonthFormat.format(Date.UTC(2026, month, 1)));

/** Reads the day from 2026-12-06 or 2026-12-06T09:30. Anything else gives undefined. */
export function toDay(value: string | null | undefined): CalendarDate | undefined {
    try {
        return value ? parseDate(value.slice(0, 10)) : undefined;
    } catch {
        return undefined;
    }
}

/** Reads the time from 09:30, or from the end of 2026-12-06T09:30. */
export function toTime(value: string | null | undefined): string {
    return /(?:^|[T ])((?:[01]\d|2[0-3]):[0-5]\d)/.exec(value ?? '')?.[1] ?? '';
}

export function isoDay(day: DateValue): string {
    return new CalendarDate(day.year, day.month, day.day).toString();
}

export function isoTime(hour: number, minute: number): string {
    return `${pad(hour)}:${pad(minute)}`;
}

export function currentTime(minuteStep: number): string {
    const { hour, minute } = now(getLocalTimeZone());

    return isoTime(hour, minute - (minute % minuteStep));
}

function formatDay(value: string): string {
    const day = toDay(value);

    return day ? `${day.day} ${monthNames[day.month - 1]}, ${day.year}` : '';
}

function formatTime(value: string, cycle: XHourCycle): string {
    const time = toTime(value);

    if (cycle === '24' || time === '') {
        return time;
    }

    const hour = Number(time.slice(0, 2));

    return `${hour % 12 || 12}:${time.slice(3)} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatValue(value: XDateValue, mode: XDateMode, cycle: XHourCycle): string {
    if (!value) {
        return '';
    }

    if (typeof value === 'object') {
        const [start, end] = [formatDay(value.start), formatDay(value.end)];
        const sameYear = value.start.slice(0, 4) === value.end.slice(0, 4);

        // The year is written once when both ends share it: 6 Dec – 12 Dec, 2026.
        return start === end ? start : [sameYear ? start.split(',')[0] : start, end].filter(Boolean).join(' – ');
    }

    if (mode === 'time') {
        return formatTime(value, cycle);
    }

    return mode === 'datetime' ? [formatDay(value), formatTime(value, cycle)].filter(Boolean).join(' · ') : formatDay(value);
}
