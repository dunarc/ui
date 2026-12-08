<?php

namespace App\Support;

use Carbon\CarbonInterface;

final class DateTimeDisplay
{
    /**
     * The payload XDateTime shows.
     *
     * @return ($moment is null ? null : array{date: string, time: string, formatted: string, iso: string})
     */
    public static function from(?CarbonInterface $moment, ?string $timezone = null): ?array
    {
        if ($moment === null) {
            return null;
        }

        $local = $moment->toImmutable()->setTimezone($timezone ?? $moment->getTimezone());

        return [
            'date'      => $local->format('j M, Y'),
            'time'      => $local->format('g:i A'),
            'formatted' => $local->format('j M, Y \a\t g:i A'),
            'iso'       => $local->toIso8601String(),
        ];
    }
}
