<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

/**
 * Emails someone the same reset link "Forgot your password?" sends.
 */
class SendPasswordResetLink
{
    public function __construct(private RecordAudit $audit) {}

    public function handle(User $user, User $admin): void
    {
        $status = Password::broker(config('fortify.passwords'))->sendResetLink(['email' => $user->email]);

        if ($status !== Password::RESET_LINK_SENT) {
            throw ValidationException::withMessages(['email' => __($status)]);
        }

        $this->audit->handle($admin, AuditKind::Account, "Sent a password reset link to {$user->name}", about: $user);
    }
}
