<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use App\Models\ProjectImport;

/**
 * Starts a project from the New project dialog, or from a row of a CSV import. It gets the account's next key and
 * colour.
 */
class CreateProject
{
    /**
     * @param  array{name: string, description?: string|null, status: string, area?: string|null, starts_on?: string|null, due_on?: string|null}  $fields
     */
    public function handle(User $user, array $fields, ?ProjectImport $import = null): Project
    {
        $status = ProjectStatus::from($fields['status']);

        $project = Project::create([
            // @kit teams
            'team_id' => $user->current_team_id,
            // @end
            'owner_id'     => $user->id,
            'name'         => $fields['name'],
            'description'  => $fields['description'] ?? null,
            'status'       => $status,
            'area'         => $fields['area'] ?? null,
            'starts_on'    => $fields['starts_on'] ?? null,
            'due_on'       => $fields['due_on'] ?? null,
            'completed_at' => $status === ProjectStatus::Done ? now() : null,
            'import_id'    => $import?->id,
        ]);

        $project->record($import ? ActivityEvent::Imported : ActivityEvent::Created, $user);

        return $project;
    }
}
