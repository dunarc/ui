<?php

namespace App\Actions\Demo;

use App\Models\Team;
use App\Models\User;
use App\Models\Project;
use App\Models\TeamInvitation;
use Database\Seeders\DemoSeeder;

class RemoveDemoData
{
    /**
     * Deletes the demo projects, with their milestones and activity, from one account, or from every account.
     * Projects people made themselves stay. Returns how many projects went.
     */
    public function handle(?User $user = null): int
    {
        $count = Project::withTrashed()
            ->where('is_demo', true)
            ->when($user, fn ($query, User $user) => $query->visibleTo($user))
            ->get()
            ->each(fn (Project $project) => $project->forceDelete())
            ->count();
        // @kit billing

        // The demo's subscription goes too: this account's, or every one.
        $payer = $user;
        $class = User::class;
        // @kit teams
        $payer = $user?->currentTeam;
        $class = Team::class;
        // @end
        $class::endDemoSubscriptions($payer);
        $class::removeDemoHistory($payer);
        // @end
        // @kit teams

        $this->removePeople($user);
        // @end

        return $count;
    }
    // @kit teams

    /**
     * The sample people leave the team, or every team, with the sample invites. Someone left in no team is deleted.
     */
    private function removePeople(?User $user): void
    {
        $team = $user?->currentTeam;
        $emails = array_column(DemoSeeder::PEOPLE, 'email');

        TeamInvitation::query()
            ->whereIn('email', array_column(DemoSeeder::INVITES, 0))
            ->when($team, fn ($query, Team $team) => $query->where('team_id', $team->getKey()))
            ->delete();

        User::query()
            ->whereIn('email', $emails)
            ->get()
            ->each(function (User $person) use ($team): void {
                if ($team) {
                    $person->teams()->detach($team->getKey());
                } else {
                    $person->teams()->detach();
                }

                if (! $person->teams()->exists()) {
                    $person->delete();
                }
            });
    }
    // @end
}
