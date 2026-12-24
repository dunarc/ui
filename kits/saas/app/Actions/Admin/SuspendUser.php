<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Keeps someone out: they are signed out everywhere and can't sign in until the suspension is lifted. Nothing of
 * theirs is deleted.
 */
class SuspendUser
{
    public function __construct(private RecordAudit $audit) {}

    public function handle(User $user, User $admin, string $reason): void
    {
        if ($user->is($admin) || $user->isAdmin()) {
            throw ValidationException::withMessages(['reason' => 'Admins can\'t be suspended. Remove them as an admin first.']);
        }

        DB::transaction(function () use ($user, $admin, $reason): void {
            $user->suspension()->updateOrCreate([], [
                'admin_id' => $admin->getKey(),
                'reason'   => $reason,
            ]);

            if (config('session.driver') === 'database') {
                DB::connection(config('session.connection'))
                    ->table(config('session.table', 'sessions'))
                    ->where('user_id', $user->getAuthIdentifier())
                    ->delete();
            }

            // "Remember me" on any device stops working too.
            $user->forceFill(['remember_token' => Str::random(60)])->save();
        });

        $this->audit->handle($admin, AuditKind::Lock, "Suspended {$user->name}", $reason, $user);
    }
}
