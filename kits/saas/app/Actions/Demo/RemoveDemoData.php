<?php

namespace App\Actions\Demo;

use App\Models\User;
use App\Models\Project;

class RemoveDemoData
{
    /**
     * Deletes the demo projects, with their milestones and activity, from one account, or from every account.
     * Projects people made themselves stay. Returns how many projects went.
     */
    public function handle(?User $user = null): int
    {
        return Project::withTrashed()
            ->where('is_demo', true)
            ->when($user, fn ($query, User $user) => $query->visibleTo($user))
            ->get()
            ->each(fn (Project $project) => $project->forceDelete())
            ->count();
    }
}
