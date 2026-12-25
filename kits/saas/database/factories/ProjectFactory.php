<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Project;
use App\Enums\ProjectStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $starts = fake()->dateTimeBetween('-60 days', '-1 day');

        return [
            'owner_id'  => User::factory(),
            // @kit teams
            // The team the owner has open.
            'team_id' => fn (array $attributes) => User::query()
                ->whereKey($attributes['owner_id'])
                ->value('current_team_id'),
            // @end
            'name'      => rtrim(fake()->sentence(2), '.'),
            'area'      => fake()->randomElement(['Design', 'Product', 'Marketing', 'Support', 'Operations']),
            'colour'    => fake()->randomElement(['#1F6FCF', '#00876C', '#C9541A', '#5B3FD0', '#B4235F']),
            'status'    => ProjectStatus::OnTrack,
            'starts_on' => $starts,
            'due_on'    => fake()->dateTimeBetween('+1 day', '+60 days'),
        ];
    }

    /**
     * Finished, a day before it was due.
     */
    public function done(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status'       => ProjectStatus::Done,
            'due_on'       => now()->subDays(3),
            'completed_at' => now()->subDays(4),
        ]);
    }

    /**
     * Still open, a few days after its due date.
     */
    public function overdue(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => ProjectStatus::AtRisk,
            'due_on' => now()->subDays(3),
        ]);
    }

    /**
     * Added by the demo loader.
     */
    public function demo(): static
    {
        return $this->state(fn (array $attributes): array => ['is_demo' => true]);
    }
}
