<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Models\Milestone;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;

/**
 * Copies a project and its milestones, none of them done, as a new planned project with the next key.
 */
class DuplicateProject
{
    public function handle(Project $project, User $user): Project
    {
        $copy = Project::create([
            // @kit teams
            'team_id'    => $project->team_id,
            'visibility' => $project->visibility,
            // @end
            'owner_id'    => $user->id,
            'name'        => $project->name.' (copy)',
            'description' => $project->description,
            'status'      => ProjectStatus::Planned,
            'area'        => $project->area,
            'starts_on'   => $project->starts_on,
            'due_on'      => $project->due_on,
        ]);

        $copy->milestones()->createMany($project->milestones->map(fn (Milestone $milestone): array => [
            'title'    => $milestone->title,
            'due_on'   => $milestone->due_on,
            'position' => $milestone->position,
        ])->all());

        $copy->record(ActivityEvent::Created, $user);

        return $copy;
    }
}
