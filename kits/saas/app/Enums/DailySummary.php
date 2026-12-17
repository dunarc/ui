<?php

namespace App\Enums;

/**
 * One email with what changed, instead of one per event.
 */
enum DailySummary: string
{
    case Off = 'off';
    case Weekdays = 'weekdays';
    case EveryDay = 'every_day';

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::Off      => 'Off',
            self::Weekdays => 'Weekdays at 08:00',
            self::EveryDay => 'Every day at 08:00',
        };
    }
}
