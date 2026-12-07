import { xConfig } from '@/components/x/config';

/** What the backend sends for an amount. `minor` is in cents, kobo and so on. */
export type XMoneyValue = { minor: number; currency: string; formatted: string };

/** Formats minor units: 125000 in USD is $1,250.00. `compact` gives $1.3K. */
export function formatMoney(minor: number, currency: string = xConfig.region.currency, compact = false): string {
    const style = { style: 'currency', currency, currencyDisplay: 'narrowSymbol' } as const;
    const format = new Intl.NumberFormat('en', style);
    const amount = minor / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2);

    return compact ? new Intl.NumberFormat('en', { ...style, notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(amount) : format.format(amount);
}
