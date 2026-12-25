<?php

namespace App\Enums;

/**
 * How much the interface moves. The page puts it on <html> as data-motion, where the components read it.
 */
enum Motion: string
{
    case None = 'none';
    case Subtle = 'subtle';
    case Full = 'full';

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::None   => 'None',
            self::Subtle => 'Subtle',
            self::Full   => 'Full',
        };
    }
}
