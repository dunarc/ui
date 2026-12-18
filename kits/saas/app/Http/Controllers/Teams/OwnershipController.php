<?php

namespace App\Http\Controllers\Teams;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use App\Actions\Teams\TransferOwnership;

/**
 * "Transfer ownership": the owner gives the team to another member, with their password, and stays as an admin.
 */
class OwnershipController extends Controller
{
    public function update(Request $request, TransferOwnership $transfer): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();
        Gate::authorize('delete', $team);

        $request->validate([
            'user_id'  => ['required', 'integer'],
            'password' => ['required', 'string', 'current_password'],
        ], [
            'user_id.required'          => 'Pick the new owner.',
            'password.current_password' => 'That is not your password.',
        ]);

        $to = $team->members()->whereKey($request->integer('user_id'))->whereKeyNot($user->id)->first();
        abort_if($to === null, 422, 'Pick someone in the team.');

        $transfer->handle($team, $user, $to);

        return back()->with('success', "{$to->name} now owns {$team->name}.");
    }
}
