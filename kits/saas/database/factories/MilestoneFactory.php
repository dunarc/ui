<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\Milestone;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Milestone>
 */
class MilestoneFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'title'      => rtrim(fake()->sentence(3), '.'),
            'due_on'     => fake()->dateTimeBetween('-10 days', '+30 days'),
        ];
    }

    /**
     * Ticked off yesterday.
     */
    public function done(): static
    {
        return $this->state(fn (array $attributes): array => ['completed_at' => now()->subDay()]);
    }
}
