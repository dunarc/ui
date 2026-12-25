<?php

namespace App\Actions\Projects;

use App\Models\Team;
use App\Models\User;
use App\Models\Project;
use App\Models\ProjectMove;
use App\Enums\ActivityEvent;
use Illuminate\Support\Facades\DB;

/**
 * Moves a project to another team of the person moving it. It gets the next key there, and its old address says
 * where it went. People who are not in that team come off it, and if its owner is one of them, the mover owns it.
 */
class MoveProject
{
    public function handle(Project $project, Team $to, User $by): Project
    {
        $from = $project->team;

        DB::transaction(function () use ($project, $from, $to, $by): void {
            ProjectMove::create([
                'from_team_id' => $from->getKey(),
                'from_number'  => $project->number,
                'project_id'   => $project->getKey(),
            ]);

            $staying = $to->members()->pluck('users.id')->all();
            $owner = in_array($project->owner_id, $staying) ? $project->owner_id : $by->id;
            $last = (int) Project::withTrashed()->where('team_id', $to->getKey())->max('number');
            $number = $last + 1;

            $project->forceFill([
                'team_id'  => $to->getKey(),
                'number'   => $number,
                'owner_id' => $owner,
            ])->save();
            $members = $project->members()->pluck('users.id')->all();
            $pinners = $project->pinnedBy()->pluck('users.id')->all();

            $project->members()->detach(array_values(array_diff($members, $staying)));
            $project->members()->detach($owner);
            $project->pinnedBy()->detach(array_values(array_diff($pinners, $staying)));
            $project->accessRequests()->delete();
            $project->record(ActivityEvent::Moved, $by, [
                'from' => $from->name,
                'to'   => $to->name,
            ]);
        });

        return $project->setRelation('team', $to);
    }
}
