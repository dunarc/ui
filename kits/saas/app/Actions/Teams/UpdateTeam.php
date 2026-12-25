<?php

namespace App\Actions\Teams;

use App\Models\Team;

/**
 * Settings › General: the team's name and address. The old address keeps working for a while.
 */
class UpdateTeam
{
    public function handle(Team $team, string $name, string $slug): void
    {
        $team->update([
            'name' => $name,
            'slug' => $slug,
        ]);
    }
}
