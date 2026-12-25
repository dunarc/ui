<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Admin\SendPasswordResetLink;

/**
 * "Send a password reset link" in the owner admin.
 */
class PasswordResetController extends Controller
{
    public function store(Request $request, User $user, SendPasswordResetLink $send): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $send->handle($user, $admin);

        return back()->with('success', "A reset link is on its way to {$user->email}.");
    }
}
