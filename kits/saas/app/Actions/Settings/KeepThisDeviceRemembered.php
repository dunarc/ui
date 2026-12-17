<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Auth\SessionGuard;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;

/**
 * The "Keep me signed in" cookie holds the remember token and a hash of the password.
 * After either changes, this writes a new one for this device, if it had one.
 */
class KeepThisDeviceRemembered
{
    public function handle(Request $request, User $user): void
    {
        /** @var SessionGuard $guard */
        $guard = Auth::guard('web');
        $hash = $guard->hashPasswordForCookie($user->getAuthPassword());

        // This session keeps the same hash, so it is not signed out as an old one.
        if ($request->hasSession()) {
            $request->session()->put('password_hash_web', $hash);
        }

        if ($request->hasCookie($guard->getRecallerName())) {
            Cookie::queue($guard->getRecallerName(), $user->getAuthIdentifier().'|'.$user->getRememberToken().'|'.$hash, (int) config('auth.guards.web.remember', 576000));
        }
    }
}
