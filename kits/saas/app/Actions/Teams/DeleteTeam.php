<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Models\Project;
use App\Notifications\TeamDeleted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/**
 * Removes a team with its projects, their files, its invites and its members' places in it.
 * Everyone else in it gets an email. Each of them opens another team of theirs next, or a new empty one.
 */
class DeleteTeam
{
    public function handle(Team $team, User $by): void
    {
        // @kit billing
        // First, as a plan that can't be cancelled must stop the delete.
        $team->endPlans();
        // @end
        $members = $team->members()->whereKeyNot($by->id)->get();

        DB::transaction(function () use ($team): void {
            // One at a time, so each takes its files off the disk.
            $team->projects()
                ->withTrashed()
                ->each(fn (Project $project) => $project->forceDelete());
            $team->delete();
        });

        Notification::send($members, new TeamDeleted($team->name, $by->name));
    }
}
