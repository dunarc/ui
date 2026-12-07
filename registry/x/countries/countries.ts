import { countries as flagCodes } from 'country-flag-icons';
import type { XOption } from '@/components/x/combobox';
import { xConfig } from '@/components/x/config';

const names = new Intl.DisplayNames(['en'], { type: 'region' });

export function countryName(code: string): string {
    return names.of(code) ?? code;
}

/** Sorted by name, with the project's own country first. */
export function sortCountries(codes: string[]): string[] {
    return [...codes].sort(
        (left, right) =>
            Number(right === xConfig.region.country) - Number(left === xConfig.region.country) ||
            countryName(left).localeCompare(countryName(right), 'en'),
    );
}

/** Every country with a name and a two-letter code. The European Union is not a country. */
export const countryOptions: XOption[] = sortCountries(
    flagCodes.filter((code) => /^[A-Z]{2}$/.test(code) && code !== 'EU' && countryName(code) !== code),
).map((code) => ({ value: code, label: countryName(code) }));
