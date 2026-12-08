<?php

namespace App\Support;

use NumberFormatter;
use MessageFormatter;

final class MoneyDisplay
{
    /**
     * The payload XMoney shows. Minor units are cents, kobo and so on.
     *
     * @return ($minor is null ? null : array{minor: int, currency: string, formatted: string})
     */
    public static function fromMinor(?int $minor, string $currency): ?array
    {
        if ($minor === null) {
            return null;
        }

        $digits = (int) (new NumberFormatter("en@currency={$currency}", NumberFormatter::CURRENCY))->getAttribute(NumberFormatter::FRACTION_DIGITS);

        // The narrow width gives the same text as XMoney: naira is ₦ and not NGN.
        $pattern = "{0, number, ::currency/{$currency} unit-width-narrow}";

        return [
            'minor'     => $minor,
            'currency'  => $currency,
            'formatted' => (string) MessageFormatter::formatMessage('en', $pattern, [$minor / 10 ** $digits]),
        ];
    }
}
