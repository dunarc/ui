<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use App\Notifications\TwoFactorTurnedOff;
use Laravel\Fortify\Actions\DisableTwoFactorAuthentication;

/**
 * Turns off two-factor for someone who lost their phone and their recovery codes, once an admin has checked it is them.
 * They get an email saying so.
 */
class TurnOffTwoFactor
{
    public function __construct(
        private DisableTwoFactorAuthentication $disable,
        private RecordAudit $audit,
    ) {}

    public function handle(User $user, User $admin, string $reason): void
    {
        ($this->disable)($user);

        $user->notify(new TwoFactorTurnedOff);

        $this->audit->handle($admin, AuditKind::Account, "Turned off two-factor for {$user->name}", $reason, $user);
    }
}
