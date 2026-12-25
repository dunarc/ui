<?php

namespace App\Http\Controllers\Teams;

use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Teams\RemoveMember;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;

/**
 * "Leave the team". The projects they own go to the team's owner. The owner cannot leave.
 */
class MembershipController extends Controller
{
    public function destroy(Request $request, RemoveMember $remove): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();
        Gate::authorize('leave', $team);

        $owner = $team->owner();
        abort_if($owner === null, 409);

        $remove->handle($team, $user, $owner);

        return redirect(config()->string('fortify.home'))->with('success', "You left {$team->name}.");
    }
}
