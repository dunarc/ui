<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Admin\TurnOffTwoFactor;
use App\Http\Requests\Admin\ReasonRequest;

/**
 * "Turn off two-factor" in the owner admin, for someone who lost their phone and their recovery codes.
 */
class TwoFactorController extends Controller
{
    public function destroy(ReasonRequest $request, User $user, TurnOffTwoFactor $turnOff): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $turnOff->handle($user, $admin, $request->reason());

        return back()->with('success', "Two-factor is off for {$user->name}. They have an email saying so.");
    }
}
