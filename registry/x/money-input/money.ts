const MAX_DIGITS = 15;

function currencyFormat(currency: string): Intl.NumberFormat {
    return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });
}

export function currencySymbol(currency: string): string {
    return currencyFormat(currency).formatToParts(0).find((part) => part.type === 'currency')?.value ?? currency;
}

/** Decimal places the currency uses: 2 for USD, 0 for XAF. */
export function currencyDigits(currency: string): number {
    return currencyFormat(currency).resolvedOptions().maximumFractionDigits ?? 2;
}

/** Tidies what was typed: groups thousands and limits the decimals. */
export function formatTyped(text: string, digits: number): string {
    const [whole = '', ...rest] = text.replace(/[^\d.]/g, '').split('.');
    const units = whole.replace(/^0+(?=\d)/, '').slice(0, MAX_DIGITS - digits);
    const grouped = units.replace(/\B(?=(\d{3})+$)/g, ',');

    return digits > 0 && rest.length > 0 ? `${grouped || '0'}.${rest.join('').slice(0, digits)}` : grouped;
}

/** Whole minor units, such as cents, so money is never stored as a fraction. */
export function toMinor(text: string, digits: number): number | null {
    const [units = '', decimals = ''] = text.replaceAll(',', '').split('.');

    return units === '' ? null : Number(units + decimals.padEnd(digits, '0'));
}

export function fromMinor(minor: number | null, digits: number): string {
    if (minor === null) {
        return '';
    }

    const text = String(minor).padStart(digits + 1, '0');

    return formatTyped(digits > 0 ? `${text.slice(0, -digits)}.${text.slice(-digits)}` : text, digits);
}
