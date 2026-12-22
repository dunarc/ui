<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Models\Project;
use App\Models\AccessRequest;
use Illuminate\Support\Facades\DB;

/**
 * Takes someone out of a team, and off its projects. The projects they own go to someone who stays.
 * Leaving the team is the same, with the team's owner taking the projects.
 */
class RemoveMember
{
    public function handle(Team $team, User $member, User $heir): void
    {
        DB::transaction(function () use ($team, $member, $heir): void {
            $projects = Project::withTrashed()->where('team_id', $team->getKey());

            (clone $projects)->where('owner_id', $member->id)->update(['owner_id' => $heir->id]);

            $ids = (clone $projects)->pluck('id');
            $member->joinedProjects()->detach($ids);
            $member->pinnedProjects()->detach($ids);
            AccessRequest::query()
                ->where('user_id', $member->id)
                ->whereIn('project_id', $ids)
                ->delete();
            // An heir who was a member of one of those projects is now its owner, and only that.
            $heir->joinedProjects()
                ->detach((clone $projects)->where('owner_id', $heir->id)->pluck('id'));

            $team->members()->detach($member->id);
        });

        $member->forgetTeamRoles();

        if ($member->currentTeam()->is($team)) {
            $member->forceFill(['current_team_id' => null])->saveQuietly();
        }
    }
}
