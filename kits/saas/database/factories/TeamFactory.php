<?php

namespace Database\Factories;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Team>
 */
class TeamFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->company();

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(4)),
        ];
    }

    /**
     * With this person as its owner.
     */
    public function ownedBy(User $owner): static
    {
        return $this->afterCreating(function (Team $team) use ($owner): void {
            $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);
            $owner->forgetTeamRoles();
        });
    }
}
