<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;

/**
 * Admin or member. The owner's role only changes by giving the team to someone else.
 */
class ChangeMemberRole
{
    public function handle(Team $team, User $member, TeamRole $role): void
    {
        $team->members()->updateExistingPivot($member->id, ['role' => $role->value]);
        $member->forgetTeamRoles();
    }
}
