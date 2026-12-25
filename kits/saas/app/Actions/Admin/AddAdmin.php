<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Models\Admin;
use App\Enums\AuditKind;

/**
 * Lets someone open the owner admin. Without an admin who added them, as from `php artisan app:admin:add`, they are
 * the app owner.
 */
class AddAdmin
{
    public function __construct(private RecordAudit $audit) {}

    public function handle(User $user, ?User $by = null): Admin
    {
        $admin = Admin::query()->firstOrCreate(
            ['user_id' => $user->getKey()],
            ['added_by' => $by?->getKey()],
        );

        if ($by && $admin->wasRecentlyCreated) {
            $this->audit->handle($by, AuditKind::Account, "Made {$user->name} an admin", about: $user);
        }

        return $admin;
    }
}
