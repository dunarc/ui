<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * Changes or sets the password. This device stays signed in, and any device remembered with the old password has to sign in again.
 */
class UpdatePassword
{
    public function __construct(
        private KeepThisDeviceRemembered $keep,
        private SignOutOtherDevices $signOut,
    ) {}

    public function handle(Request $request, User $user, string $password, bool $signOutOthers = false): void
    {
        $user->forceFill([
            'password'            => Hash::make($password),
            'password_changed_at' => now(),
        ])->save();

        $this->keep->handle($request, $user);

        if ($signOutOthers) {
            $this->signOut->handle($request, $user);
        }
    }
}
