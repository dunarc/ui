<?php

namespace App\Http\Controllers\Teams;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Teams\TransferOwnership;
use App\Http\Requests\Teams\TransferOwnershipRequest;

/**
 * "Transfer ownership": the owner gives the team to another member, with their password, and stays as an admin.
 */
class OwnershipController extends Controller
{
    public function update(TransferOwnershipRequest $request, TransferOwnership $transfer): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();

        $to = $team->members()
            ->whereKey($request->integer('user_id'))
            ->whereKeyNot($user->id)
            ->first();
        abort_if($to === null, 422, 'Pick someone in the team.');

        $transfer->handle($team, $user, $to);

        return back()->with('success', "{$to->name} now owns {$team->name}.");
    }
}
