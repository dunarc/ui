<?php

namespace App\Enums;

/**
 * What Settings › Notifications lets people turn on or off, by email and in the app.
 * Security emails, such as a new sign-in or a password change, always go out and are not listed.
 */
enum NotificationTopic: string
{
    case Mention = 'mention';
    case Comment = 'comment';
    case Status = 'status';
    case Due = 'due';
    // @kit teams
    case Join = 'join';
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
            self::Mention => 'Someone mentions me',
            self::Comment => 'New comments on my projects',
            self::Status  => 'A project I own changes status',
            self::Due     => 'Due dates are close',
            // @kit teams
            self::Join => 'Someone joins the team',
            // @end
            // @kit billing
            self::Billing => 'Payments and invoices',
            // @end
        };
    }

    /**
     * One line under the label.
     */
    public function note(): string
    {
        return match ($this) {
            self::Mention => 'In comments and descriptions',
            self::Comment => 'Projects you own or are a member of',
            self::Status  => 'For example, from On track to At risk',
            self::Due     => 'One day before, at 09:00 your time',
            // @kit teams
            self::Join => 'Only owners and admins',
            // @end
            // @kit billing
            self::Billing => 'Receipts and failed payments',
            // @end
        };
    }

    /**
     * Whether it starts on, by email and in the app.
     *
     * @return array{email: bool, app: bool}
     */
    public function defaults(): array
    {
        return match ($this) {
            self::Status  => [
                'email' => false,
                'app'   => true,
            ],
            // @kit teams
            self::Join    => [
                'email' => true,
                'app'   => false,
            ],
            // @end
            // @kit billing
            self::Billing => [
                'email' => true,
                'app'   => false,
            ],
            // @end
            default       => [
                'email' => true,
                'app'   => true,
            ],
        };
    }
}
