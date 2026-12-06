// The "max" data checks each country's real number ranges. The default data only checks rough length.
import {
    AsYouType,
    getCountries,
    getCountryCallingCode,
    isValidPhoneNumber,
    parsePhoneNumberFromString,
    type CountryCode,
} from 'libphonenumber-js/max';
import type { XOption } from '@/components/x/combobox';
import { countryName, sortCountries } from '@/components/x/countries';

export function dialCode(country: string): string {
    return `+${getCountryCallingCode(country as CountryCode)}`;
}

export const phoneCountryOptions: XOption[] = sortCountries(getCountries()).map((code) => ({
    value: code,
    label: countryName(code),
    description: dialCode(code),
    keywords: dialCode(code).slice(1),
}));

/** Adds the missing "+" to numbers stored as digits only. */
function withPlus(value: string): string {
    const digits = value.replace(/\D/g, '');

    return digits && `+${digits}`;
}

export function formatNational(national: string, country: string): string {
    return new AsYouType(country as CountryCode).input(national);
}

/** Splits a stored number into its country and formatted national part. */
export function splitPhone(value: string): { country: string; national: string } | undefined {
    const parsed = parsePhoneNumberFromString(withPlus(value));

    return parsed?.country && { country: parsed.country, national: formatNational(parsed.nationalNumber, parsed.country) };
}

/** Returns E.164, such as +2348012345678. Text starting with "+" is already international. */
export function toE164(national: string, country: string): string {
    const digits = national.replace(/\D/g, '');

    if (digits === '') {
        return '';
    }

    if (national.trim().startsWith('+')) {
        return `+${digits}`;
    }

    return parsePhoneNumberFromString(digits, country as CountryCode)?.number ?? `${dialCode(country)}${digits}`;
}

/** For form validation. Blank is valid, so pair it with a required rule when needed. */
export function isPhoneValid(value: string | null | undefined): boolean {
    return !value?.trim() || isValidPhoneNumber(withPlus(value));
}
