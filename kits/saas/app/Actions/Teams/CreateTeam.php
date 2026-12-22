<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

/**
 * Makes a team with someone as its owner, and opens it for them.
 */
class CreateTeam
{
    public function handle(User $owner, string $name, ?string $slug = null): Team
    {
        $team = DB::transaction(function () use ($owner, $name, $slug): Team {
            $team = Team::create([
                'name' => $name,
                'slug' => $slug ?: Team::addressFor($name),
            ]);
            $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

            return $team;
        });

        $owner->forgetTeamRoles();
        $owner->switchTeam($team);

        return $team;
    }

    /**
     * The team everyone gets at sign-up, such as "Amara's team". It can be renamed later.
     */
    public function personal(User $owner): Team
    {
        $first = Str::before(trim($owner->name), ' ') ?: $owner->name;

        return $this->handle($owner, Str::endsWith($first, 's') ? "{$first}' team" : "{$first}'s team");
    }
}
