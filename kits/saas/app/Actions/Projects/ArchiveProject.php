<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ActivityEvent;

/**
 * Takes a project out of the lists and the overview, or brings it back. Nothing in it is lost.
 */
class ArchiveProject
{
    public function handle(Project $project, User $user, bool $archive = true): void
    {
        if (($project->archived_at !== null) === $archive) {
            return;
        }

        $project->update(['archived_at' => $archive ? now() : null]);
        $project->record($archive ? ActivityEvent::Archived : ActivityEvent::Unarchived, $user);
    }
}
