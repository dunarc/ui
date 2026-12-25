<?php

namespace App\Enums;

/**
 * How much room controls, lists and tables take. Compact sets data-density on <html>.
 */
enum Density: string
{
    case Comfortable = 'comfortable';
    case Compact = 'compact';

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::Comfortable => 'Comfortable',
            self::Compact     => 'Compact',
        };
    }
}
