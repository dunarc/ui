<?php

namespace Database\Factories;

use App\Models\User;
use App\Enums\SocialProvider;
use App\Models\SocialAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SocialAccount>
 */
class SocialAccountFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id'     => User::factory(),
            'provider'    => SocialProvider::Google,
            'provider_id' => (string) fake()->unique()->randomNumber(9),
            'email'       => fake()->safeEmail(),
            'name'        => fake()->name(),
        ];
    }

    /**
     * Linked through GitHub instead.
     */
    public function github(): static
    {
        return $this->state(fn (array $attributes) => [
            'provider' => SocialProvider::GitHub,
        ]);
    }
}
