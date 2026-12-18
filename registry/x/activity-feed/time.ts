const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86_400_000;

export function toDate(value: Date | string | number): Date {
    return value instanceof Date ? value : new Date(typeof value === 'string' ? value.replace(' ', 'T') : value);
}

/** Whole days between two dates, by the calendar, not by 24 hours. */
function daysBetween(date: Date, now: Date): number {
    const start = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();

    return Math.round((start(now) - start(date)) / DAY);
}

const clock = (date: Date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${date.getHours() < 12 ? 'AM' : 'PM'}`;

/** Just now, 12 min ago, 3 hours ago, Yesterday, 6 Dec, or 6 Dec 2025. */
export function activityTime(value: Date | string | number, now = new Date()): string {
    const date = toDate(value);
    const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
    const days = daysBetween(date, now);

    if (Number.isNaN(minutes)) {
        return '';
    }

    if (minutes < 1) {
        return 'Just now';
    }

    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    if (days === 0) {
        const hours = Math.floor(minutes / 60);

        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }

    if (days === 1) {
        return 'Yesterday';
    }

    return `${date.getDate()} ${MONTHS[date.getMonth()]}${date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`}`;
}

/** The full date and time, for the tooltip. */
export function activityFullTime(value: Date | string | number): string {
    const date = toDate(value);

    return Number.isNaN(date.getTime()) ? '' : `${date.getDate()} ${MONTHS[date.getMonth()]}, ${date.getFullYear()} at ${clock(date)}`;
}

/** The heading of a day group: Today, Yesterday, or the date in the reader's language, such as Dec 5. */
export function activityDay(value: Date | string | number, now = new Date()): string {
    const date = toDate(value);
    const days = daysBetween(date, now);

    if (Number.isNaN(days)) {
        return '';
    }

    if (days === 0) {
        return 'Today';
    }

    if (days === 1) {
        return 'Yesterday';
    }

    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) }).format(date);
}

/** The time of day, such as 4:12 PM, for items under a day heading. Today's items keep "12 min ago". */
export function activityClockTime(value: Date | string | number, now = new Date()): string {
    const date = toDate(value);

    return daysBetween(date, now) === 0 ? activityTime(date, now) : Number.isNaN(date.getTime()) ? '' : clock(date);
}
