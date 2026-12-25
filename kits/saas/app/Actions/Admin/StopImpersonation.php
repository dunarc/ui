<?php

namespace App\Actions\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use App\Support\Admin\Impersonation;
use Illuminate\Support\Facades\Auth;

class StopImpersonation
{
    /**
     * Signs the admin back in. Returns false when they are no longer an admin, and then nobody stays signed in.
     * The person's own sessions and "remember me" are left alone.
     */
    public function handle(Request $request, Impersonation $impersonation): bool
    {
        $request->session()->forget([Impersonation::KEY, 'auth.password_confirmed_at']);
        $admin = User::query()->find($impersonation->adminId);

        if (! $admin?->isAdmin()) {
            Auth::guard('web')->logoutCurrentDevice();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return false;
        }

        Auth::guard('web')->login($admin);

        if ($impersonation->confirmedAt !== null) {
            $request->session()->put('auth.password_confirmed_at', $impersonation->confirmedAt);
        }

        return true;
    }
}
