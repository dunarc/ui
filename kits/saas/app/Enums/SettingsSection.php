<?php

namespace App\Enums;

/**
 * The sections of the settings dialog. Each has its own address, such as /settings/profile.
 */
enum SettingsSection: string
{
    case Profile = 'profile';
    case Security = 'security';
    case Notifications = 'notifications';
    case Appearance = 'appearance';
    case Shortcuts = 'shortcuts';
    // @kit teams
    case General = 'general';
    case Members = 'members';
    // @end
    // @kit billing
    case Billing = 'billing';
    // @end

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::Profile       => 'Profile',
            self::Security      => 'Security',
            self::Notifications => 'Notifications',
            self::Appearance    => 'Appearance',
            self::Shortcuts     => 'Keyboard shortcuts',
            // @kit teams
            self::General => 'General',
            self::Members => 'Members',
            // @end
            // @kit billing
            self::Billing => 'Billing',
            // @end
        };
    }
}
