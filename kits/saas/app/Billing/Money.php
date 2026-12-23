<?php

namespace App\Billing;

use NumberFormatter;
use MessageFormatter;

/**
 * Amounts in the smallest unit of a currency, written out for invoices, emails and summary lines.
 */
final class Money
{
    /**
     * 28800 in USD is "$288.00".
     */
    public static function format(int $minor, ?string $currency = null): string
    {
        $currency = strtoupper($currency ?? config()->string('billing.currency'));
        $formatter = new NumberFormatter("en@currency={$currency}", NumberFormatter::CURRENCY);
        $digits = (int) $formatter->getAttribute(NumberFormatter::FRACTION_DIGITS);

        // The narrow symbol, as on the pages: naira is ₦ and not NGN.
        $pattern = "{0, number, ::currency/{$currency} unit-width-narrow precision-currency-standard}";

        return (string) MessageFormatter::formatMessage('en', $pattern, [$minor / 10 ** $digits]);
    }

    /**
     * "a month" or "a year", after a price.
     */
    public static function per(string $period): string
    {
        return $period === 'yearly' ? 'a year' : 'a month';
    }
}
