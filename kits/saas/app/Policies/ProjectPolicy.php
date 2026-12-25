<?php

namespace App\Policies;

use App\Models\Team;
use App\Models\User;
use App\Models\Project;
use App\Enums\ProjectVisibility;

/**
 * Who can open a project, change it, and delete or move it.
 */
class ProjectPolicy
{
    /**
     * Open it, comment on it and see its files.
     */
    public function view(User $user, Project $project): bool
    {
        // @kit teams
        // In the team, it is for everyone, or they run the team, or they are on it.
        if ($this->team($user, $project) && ($project->visibility === ProjectVisibility::Team || $this->runsTeam($user, $project) || $project->isOn($user))) {
            return true;
        }

        // @end
        return $project->owner()->is($user);
    }

    /**
     * Edit it, its milestones and files, its status and its people.
     */
    public function update(User $user, Project $project): bool
    {
        // @kit teams
        if ($this->runsTeam($user, $project) || ($this->team($user, $project) && $project->isOn($user))) {
            return true;
        }

        // @end
        return $project->owner()->is($user);
    }

    /**
     * Delete it, restore it, give it a new owner or move it to another team.
     */
    public function delete(User $user, Project $project): bool
    {
        // @kit teams
        if ($this->runsTeam($user, $project)) {
            return true;
        }

        // @end
        return $project->owner()->is($user);
    }
    // @kit teams

    /**
     * The project's team, when they are in it.
     */
    private function team(User $user, Project $project): ?Team
    {
        $team = $user->currentTeam?->is($project->team) ? $user->currentTeam : $project->team;

        return $team && $user->roleIn($team) ? $team : null;
    }

    private function runsTeam(User $user, Project $project): bool
    {
        $team = $this->team($user, $project);

        return $team !== null && $user->runs($team);
    }
    // @end
}
