<?php

namespace App\Actions\Phone;

use libphonenumber\PhoneNumberUtil;
use libphonenumber\PhoneNumberFormat;
use libphonenumber\NumberParseException;

final class NormalizePhoneNumber
{
    /**
     * Returns the number in E.164 (`+2348012345678`), or null when it is blank or not valid for its country.
     * Numbers starting with `+` or `00` are read as international. Anything else is read against `$defaultRegion`.
     */
    public function handle(?string $raw, string $defaultRegion = 'US'): ?string
    {
        $number = preg_replace('/^00/', '+', trim((string) $raw));

        // The parser accepts letters, as in 1-800-FLOWERS, which no one means to store.
        if (! preg_match('/^[\d\s+().\/-]+$/', $number)) {
            return null;
        }

        $util = PhoneNumberUtil::getInstance();

        try {
            $parsed = $util->parse($number, $defaultRegion);
        } catch (NumberParseException) {
            return null;
        }

        return $util->isValidNumber($parsed) ? $util->format($parsed, PhoneNumberFormat::E164) : null;
    }
}
