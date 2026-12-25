<?php

namespace App\Policies;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;

/**
 * What each role can do to the team itself. Settings › Members has the table people see.
 */
class TeamPolicy
{
    /**
     * Change its name, logo and address, invite people and change their roles. Owners and admins.
     */
    public function update(User $user, Team $team): bool
    {
        return $user->runs($team);
    }

    /**
     * Delete it, or give it to someone else. Only the owner.
     */
    public function delete(User $user, Team $team): bool
    {
        return $user->owns($team);
    }

    /**
     * Leave it. The owner gives it to someone else first.
     */
    public function leave(User $user, Team $team): bool
    {
        $role = $user->roleIn($team);

        return $role !== null && $role !== TeamRole::Owner;
    }
}
