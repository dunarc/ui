<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;

/**
 * Starts a project from the New project dialog. It gets the account's next key and colour.
 */
class CreateProject
{
    /**
     * @param  array{name: string, description?: string|null, status: string, area?: string|null, starts_on?: string|null, due_on?: string|null}  $fields
     */
    public function handle(User $user, array $fields): Project
    {
        $status = ProjectStatus::from($fields['status']);

        $project = Project::create([
            'owner_id'     => $user->id,
            'name'         => $fields['name'],
            'description'  => $fields['description'] ?? null,
            'status'       => $status,
            'area'         => $fields['area'] ?? null,
            'starts_on'    => $fields['starts_on'] ?? null,
            'due_on'       => $fields['due_on'] ?? null,
            'completed_at' => $status === ProjectStatus::Done ? now() : null,
        ]);

        $project->record(ActivityEvent::Created, $user);

        return $project;
    }
}
