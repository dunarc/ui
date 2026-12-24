<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Admin;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Admin>
 */
class AdminFactory extends Factory
{
    /**
     * An admin with two-factor on, who can open the owner admin.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id'  => User::factory()->withTwoFactor(),
            'added_by' => null,
        ];
    }
}
