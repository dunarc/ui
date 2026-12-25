/** "Dec 12", or "Dec 12, 2025" for another year. */
export function shortDate(iso: string): string {
    const date = new Date(iso);
    const thisYear = date.getFullYear() === new Date().getFullYear();

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        ...(thisYear ? {} : { year: 'numeric' }),
    });
}

/** "Sep 2, 2026". */
export function longDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/** "active now", "2 hours ago", "yesterday" or "Dec 12", for the list of signed-in devices. */
export function lastSeen(iso: string, now = Date.now()): string {
    const minutes = Math.round((now - new Date(iso).getTime()) / 60_000);

    if (minutes < 5) {
        return 'active now';
    }

    if (minutes < 60) {
        return `${minutes} minutes ago`;
    }

    const hours = Math.round(minutes / 60);

    if (hours < 24) {
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }

    return hours < 48 ? 'yesterday' : shortDate(iso);
}
