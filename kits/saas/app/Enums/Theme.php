<?php

namespace App\Enums;

/**
 * Light or dark, or whatever the device uses. Settings › Appearance saves it on the account.
 */
enum Theme: string
{
    case Light = 'light';
    case Dark = 'dark';
    case System = 'system';

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::Light  => 'Light',
            self::Dark   => 'Dark',
            self::System => 'Match device',
        };
    }
}
