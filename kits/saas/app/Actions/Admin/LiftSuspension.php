<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;

/**
 * Lets a suspended person sign in again.
 */
class LiftSuspension
{
    public function __construct(private RecordAudit $audit) {}

    public function handle(User $user, User $admin): void
    {
        if ($user->suspension()->delete() > 0) {
            $this->audit->handle($admin, AuditKind::Lock, "Lifted the suspension of {$user->name}", about: $user);
        }

        $user->unsetRelation('suspension');
    }
}
