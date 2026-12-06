/** What the backend sends for a moment. Already in the right timezone. */
export type XDateTimeValue = { date: string; time: string; formatted: string; iso?: string };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Reads 2026-12-06, 2026-12-06T09:30 or a full timestamp, which is shown in the viewer's timezone. */
export function formatDateTime(iso: string): XDateTimeValue | null {
    const dayOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
    // Without a time, browsers read the day as UTC, which can be the day before.
    const moment = new Date(dayOnly ? `${iso}T00:00` : iso.replace(' ', 'T'));

    if (Number.isNaN(moment.getTime())) {
        return null;
    }

    const date = `${moment.getDate()} ${MONTHS[moment.getMonth()]}, ${moment.getFullYear()}`;
    const hour = moment.getHours();
    const time = dayOnly ? '' : `${hour % 12 || 12}:${String(moment.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;

    return { date, time, formatted: time ? `${date} at ${time}` : date, iso };
}
