<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Models\AccessRequest;
use App\Enums\ProjectVisibility;
use Illuminate\Support\Facades\DB;

/**
 * Who is on a project, who owns it and who can see it. Only people in its team can be on it.
 */
class ChangeProjectPeople
{
    public function addMember(Project $project, User $member): void
    {
        if (! $project->owner()->is($member)) {
            $project->members()->syncWithoutDetaching([$member->id]);
        }

        AccessRequest::query()
            ->where('project_id', $project->getKey())
            ->where('user_id', $member->id)
            ->delete();
    }

    public function removeMember(Project $project, User $member): void
    {
        $project->members()->detach($member->id);
    }

    /**
     * The members, all at once, from the edit page.
     *
     * @param  list<int>  $ids
     */
    public function syncMembers(Project $project, array $ids): void
    {
        $project->members()->sync(array_values(array_diff($ids, [$project->owner_id])));
        AccessRequest::query()
            ->where('project_id', $project->getKey())
            ->whereIn('user_id', $ids)
            ->delete();
    }

    /**
     * Someone else owns it. The owner before stays on it as a member.
     */
    public function changeOwner(Project $project, User $owner): void
    {
        if ($project->owner()->is($owner)) {
            return;
        }

        DB::transaction(function () use ($project, $owner): void {
            $before = $project->owner_id;
            $project->update(['owner_id' => $owner->id]);
            $project->members()->detach($owner->id);
            $project->members()->syncWithoutDetaching([$before]);
        });
    }

    public function changeVisibility(Project $project, ProjectVisibility $visibility): void
    {
        $project->update(['visibility' => $visibility]);
    }
}
