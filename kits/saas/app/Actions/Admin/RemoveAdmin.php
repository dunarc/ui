<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use Illuminate\Validation\ValidationException;

/**
 * Takes someone out of the owner admin. The app owner stays, and nobody removes themselves.
 */
class RemoveAdmin
{
    public function __construct(private RecordAudit $audit) {}

    public function handle(User $user, User $by): void
    {
        $admin = $user->admin;

        if ($admin === null) {
            return;
        }

        if ($admin->isOwner()) {
            throw ValidationException::withMessages(['admin' => 'The app owner stays an admin.']);
        }

        if ($user->is($by)) {
            throw ValidationException::withMessages(['admin' => 'Ask another admin to remove you.']);
        }

        $admin->delete();
        $user->unsetRelation('admin');

        $this->audit->handle($by, AuditKind::Account, "Removed {$user->name} as an admin", about: $user);
    }
}
