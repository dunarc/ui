<?php

namespace App\Enums;

/**
 * The kinds of entry in the owner admin's audit log, which its "Kind of action" filter lists.
 */
enum AuditKind: string
{
    case SignedInAs = 'signed-in-as';
    case Money = 'money';
    case Account = 'account';
    case Lock = 'lock';

    /**
     * The name people see on the entry.
     */
    public function label(): string
    {
        return match ($this) {
            self::SignedInAs => 'Signed in as',
            self::Money      => 'Money',
            self::Account    => 'Account',
            self::Lock       => 'Lock',
        };
    }
}
