<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name'                => fake()->name(),
            'email'               => fake()->unique()->safeEmail(),
            'email_verified_at'   => now(),
            'password'            => static::$password ??= Hash::make('password'),
            'password_changed_at' => now(),
            'remember_token'      => Str::random(10),
        ];
    }

    /**
     * Someone who only signs in with Google or GitHub, and has never chosen a password.
     */
    public function withoutPassword(): static
    {
        return $this->state(fn (array $attributes) => [
            'password_changed_at' => null,
        ]);
    }

    /**
     * Two-factor sign-in is on, with the codes Fortify makes.
     */
    public function withTwoFactor(): static
    {
        return $this->state(fn (array $attributes) => [
            'two_factor_secret'         => encrypt('JBSWY3DPEHPK3PXP'),
            'two_factor_recovery_codes' => encrypt(json_encode(['f3kq9-xm2pd', '7hw4c-bn8ra', 'p2zt6-kd9ve', 'm8yx3-qr5fj', 'c4nv7-ws2lt', 'r9bd2-hz6kp', 'e5ju8-tg3mx', 'k6pa4-vy7nc'])),
            'two_factor_confirmed_at'   => now(),
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
