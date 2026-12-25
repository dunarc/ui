<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Models\Milestone;
use App\Enums\ActivityEvent;

/**
 * Adds a milestone at the end of a project, or ticks one off and back. Each is a line of the history.
 */
class SaveMilestone
{
    public function add(Project $project, User $user, string $title, ?string $dueOn = null): Milestone
    {
        $milestone = $project->milestones()->create([
            'title'    => $title,
            'due_on'   => $dueOn,
            'position' => (int) $project->milestones()->max('position') + 1,
        ]);

        $project->record(ActivityEvent::MilestoneAdded, $user, ['milestone' => $title]);
        $project->touch();

        return $milestone;
    }

    public function complete(Milestone $milestone, User $user, bool $done): void
    {
        if (($milestone->completed_at !== null) === $done) {
            return;
        }

        $milestone->update(['completed_at' => $done ? now() : null]);

        if ($done) {
            $milestone->project->record(ActivityEvent::MilestoneCompleted, $user, ['milestone' => $milestone->title]);
        }

        $milestone->project->touch();
    }
}
