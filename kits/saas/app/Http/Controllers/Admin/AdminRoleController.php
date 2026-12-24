<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Admin\AddAdmin;
use App\Actions\Admin\RemoveAdmin;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

/**
 * Making someone an admin from their page in the owner admin, and taking it away.
 */
class AdminRoleController extends Controller
{
    public function store(Request $request, User $user, AddAdmin $add): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $add->handle($user, $admin);

        $note = $user->hasTwoFactor() ? '' : ' It opens for them once they turn on two-factor sign-in.';

        return back()->with('success', "{$user->name} is an admin.{$note}");
    }

    public function destroy(Request $request, User $user, RemoveAdmin $remove): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $remove->handle($user, $admin);

        return back()->with('success', "{$user->name} is no longer an admin.");
    }
}
