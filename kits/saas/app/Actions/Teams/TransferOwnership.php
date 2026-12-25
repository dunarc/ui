<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Support\Facades\DB;
use App\Notifications\OwnershipTransferred;

/**
 * Makes another member the owner. The owner before stays in the team as an admin.
 */
class TransferOwnership
{
    public function handle(Team $team, User $from, User $to): void
    {
        DB::transaction(function () use ($team, $from, $to): void {
            $team->members()->updateExistingPivot($from->id, ['role' => TeamRole::Admin->value]);
            $team->members()->updateExistingPivot($to->id, ['role' => TeamRole::Owner->value]);
        });

        $from->forgetTeamRoles();
        $to->forgetTeamRoles();

        $to->notify(new OwnershipTransferred($team, $from));
    }
}
