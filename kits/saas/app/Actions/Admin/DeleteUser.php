<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use App\Actions\Settings\DeleteAccount;
use Illuminate\Validation\ValidationException;

/**
 * Deletes someone's account from the owner admin, as Delete account in their own settings would. Not while they own
 * a team with other people in it: it moves to someone first.
 */
class DeleteUser
{
    public function __construct(
        private DeleteAccount $delete,
        private RecordAudit $audit,
    ) {}

    public function handle(User $user, User $admin, string $reason): void
    {
        $blocked = $this->blockedBecause($user, $admin);

        if ($blocked !== null) {
            throw ValidationException::withMessages(['reason' => $blocked]);
        }

        // @kit billing
        // Before the audit log says it was done, as a plan that can't be cancelled keeps the account.
        $this->delete->endPlans($user);
        // @end
        $this->audit->handle($admin, AuditKind::Lock, "Deleted the account of {$user->name}, {$user->email}", $reason, $user);
        $this->delete->handle($user);
    }

    /**
     * Why the account can't be deleted now, such as "Owns Mensah & Co: move it to someone first.", or null.
     */
    public function blockedBecause(User $user, User $admin): ?string
    {
        if ($user->is($admin) || $user->isAdmin()) {
            return 'Admins can\'t be deleted here. Remove them as an admin first.';
        }
        // @kit teams

        $owned = $user->teams
            ->filter(fn ($team) => $user->owns($team) && $team->members()->count() > 1)
            ->pluck('name');

        if ($owned->isNotEmpty()) {
            return 'Owns '.$owned->join(', ', ' and ').': move it to someone first.';
        }
        // @end

        return null;
    }
}
