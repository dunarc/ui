const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86_400_000;

export function toDate(value: Date | string | number | undefined): Date {
    return value instanceof Date ? value : new Date(typeof value === 'string' ? value.replace(' ', 'T') : (value ?? Date.now()));
}

const clock = (date: Date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${date.getHours() < 12 ? 'AM' : 'PM'}`;

/** Whole days between two dates, by the calendar, not by 24 hours. */
function daysBetween(date: Date, now: Date): number {
    const start = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();

    return Math.round((start(now) - start(date)) / DAY);
}

/** Just now, 2 minutes ago, 3 hours ago, Yesterday at 4:20 PM, or 6 Dec at 9:15 AM. */
export function timeAgo(value: Date | string | number | undefined, now = new Date()): string {
    const date = toDate(value);
    const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
    const days = daysBetween(date, now);

    if (minutes < 1) {
        return 'Just now';
    }

    if (minutes < 60) {
        return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
    }

    if (days === 0) {
        const hours = Math.floor(minutes / 60);

        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }

    if (days === 1) {
        return `Yesterday at ${clock(date)}`;
    }

    const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`;

    return `${date.getDate()} ${MONTHS[date.getMonth()]}${year} at ${clock(date)}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The short form, for tight rows: now, 2m, 3h, Yesterday, Mon, or 6 Dec. */
export function shortTimeAgo(value: Date | string | number | undefined, now = new Date()): string {
    const date = toDate(value);
    const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
    const days = daysBetween(date, now);

    if (minutes < 1) {
        return 'now';
    }

    if (minutes < 60) {
        return `${minutes}m`;
    }

    if (days === 0) {
        return `${Math.floor(minutes / 60)}h`;
    }

    if (days === 1) {
        return 'Yesterday';
    }

    if (days < 7) {
        return WEEKDAYS[date.getDay()]!;
    }

    return `${date.getDate()} ${MONTHS[date.getMonth()]}${date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`}`;
}

/** The heading a notification sits under. */
export function dayGroup(value: Date | string | number | undefined, now = new Date()): 'Today' | 'Yesterday' | 'Earlier' {
    const days = daysBetween(toDate(value), now);

    return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : 'Earlier';
}

/** True when the time of day falls between two times such as 22:00 and 07:00, which may cross midnight. */
export function isBetween(from: string, to: string, now = new Date()): boolean {
    const minutes = (time: string) => {
        const [hours = 0, mins = 0] = time.split(':').map(Number);

        return hours * 60 + mins;
    };
    const current = now.getHours() * 60 + now.getMinutes();
    const start = minutes(from);
    const end = minutes(to);

    return start <= end ? current >= start && current < end : current >= start || current < end;
}
