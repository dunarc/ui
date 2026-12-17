<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ActivityEvent;

/**
 * Brings back a deleted project, from Undo or from its "not here any more" page.
 */
class RestoreProject
{
    public function handle(Project $project, User $user): void
    {
        if (! $project->trashed()) {
            return;
        }

        $project->restore();
        $project->record(ActivityEvent::Restored, $user);
    }
}
