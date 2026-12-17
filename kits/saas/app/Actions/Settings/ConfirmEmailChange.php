<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Validation\ValidationException;

/**
 * The link to the new address was opened: it becomes the one they sign in with.
 */
class ConfirmEmailChange
{
    /**
     * @throws ValidationException when another account took the address while the link waited
     */
    public function handle(User $user): void
    {
        $email = (string) $user->pending_email;

        if (User::query()->where('email', $email)->whereKeyNot($user->getKey())->exists()) {
            $user->update(['pending_email' => null]);

            throw ValidationException::withMessages(['email' => 'Another account started using that address, so we kept your old one.']);
        }

        $user->forceFill([
            'email'             => $email,
            'email_verified_at' => now(),
            'pending_email'     => null,
        ])->save();
    }
}
