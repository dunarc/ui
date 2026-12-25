<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Admin\SuspendUser;
use App\Http\Controllers\Controller;
use App\Actions\Admin\LiftSuspension;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Admin\ReasonRequest;

/**
 * Suspend on a user's page in the owner admin, and lifting it again.
 */
class SuspensionController extends Controller
{
    public function store(ReasonRequest $request, User $user, SuspendUser $suspend): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $suspend->handle($user, $admin, $request->reason());

        return back()->with('success', "{$user->name} is suspended and signed out everywhere.");
    }

    public function destroy(Request $request, User $user, LiftSuspension $lift): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $lift->handle($user, $admin);

        return back()->with('success', "{$user->name} can sign in again.");
    }
}
