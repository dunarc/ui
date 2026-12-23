import { formatMoney } from '@/components/x/money';
import type { BillingCard } from '@/types';

/**
 * The server sends days as 2027-01-15. Read as a local day, so it stays Jan 15 in every time zone, where
 * new Date('2027-01-15') would be midnight in London and Jan 14 in Lagos's evening or in New York.
 */
function localDay(iso: string): Date {
    const [year, month, day] = iso.slice(0, 10).split('-').map(Number);

    return new Date(year, month - 1, day);
}

/** "Jan 15", or "Jan 15, 2028" for another year. */
export function day(iso: string): string {
    const date = localDay(iso);
    const thisYear = date.getFullYear() === new Date().getFullYear();

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        ...(thisYear ? {} : { year: 'numeric' }),
    });
}

/** "Jan 15, 2027". */
export function longDay(iso: string): string {
    return localDay(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/** Days from today until the day given, 0 for today. */
export function daysUntil(iso: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round((localDay(iso).getTime() - today.getTime()) / 86_400_000);
}

/**
 * An address with a query string, such as the preview's. Wayfinder takes the query in a different place with
 * teams, where every address starts with the team, so the pages add it themselves.
 */
export function withQuery(
    url: string,
    query: Record<string, string | number>,
): string {
    const params = new URLSearchParams(
        Object.entries(query).map(([key, value]) => [key, String(value)]),
    );

    return `${url}${url.includes('?') ? '&' : '?'}${params}`;
}

/** $2,880.00, with the cents, as on an invoice. Minor units. */
export function money(minor: number, currency: string): string {
    return formatMoney(minor, currency);
}

/** "Visa •••• 4242". */
export function cardName(card: BillingCard): string {
    const brand = card.brand.charAt(0).toUpperCase() + card.brand.slice(1);

    return `${brand} •••• ${card.last4}`;
}

/** 1 GB, or 1.5 TB, from bytes. */
export function storageSize(bytes: number): string {
    const gb = bytes / 1024 ** 3;

    if (gb >= 1000) {
        return `${Number((gb / 1024).toFixed(1))} TB`;
    }

    return gb >= 10 ? `${Math.round(gb)} GB` : `${Number(gb.toFixed(1))} GB`;
}
