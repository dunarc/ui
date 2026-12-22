<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;

/**
 * Moves a project to another status, from the board, the status menu, Mark as done or the selection bar.
 * Done keeps the moment it was finished, which the overview counts.
 */
class ChangeProjectStatus
{
    public function handle(Project $project, User $user, ProjectStatus $status): void
    {
        if ($project->status === $status) {
            return;
        }

        $from = $project->status;

        $project->update([
            'status'       => $status,
            'completed_at' => $status === ProjectStatus::Done ? now() : null,
        ]);

        if ($status === ProjectStatus::Done) {
            $project->record(ActivityEvent::Completed, $user);
        } else {
            $project->record(ActivityEvent::StatusChanged, $user, [
                'from' => $from->value,
                'to'   => $status->value,
            ]);
        }
    }
}
