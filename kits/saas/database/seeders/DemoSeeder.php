<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Sample data, so a new app looks alive. DatabaseSeeder never calls it: run `php artisan app:demo:load`.
 */
class DemoSeeder extends Seeder
{
    /**
     * The people of Halcyon Studio. Amara owns it.
     *
     * @var list<array{name: string, email: string}>
     */
    public const array PEOPLE = [
        ['name' => 'Amara Okafor', 'email' => 'amara@halcyon.studio'],
        ['name' => 'Zainab Musa', 'email' => 'zainab@halcyon.studio'],
        ['name' => 'Kofi Mensah', 'email' => 'kofi@halcyon.studio'],
        ['name' => 'Ifeoma Obi', 'email' => 'ifeoma@halcyon.studio'],
        ['name' => 'Tunde Bakare', 'email' => 'tunde@halcyon.studio'],
        ['name' => 'Adaeze Braithwaite', 'email' => 'adaeze@halcyon.studio'],
    ];

    public function run(): void
    {
        $password = Hash::make('password');

        foreach (self::PEOPLE as $person) {
            User::query()->firstOrCreate(['email' => $person['email']], [
                'name'              => $person['name'],
                'password'          => $password,
                'email_verified_at' => now(),
            ]);
        }
    }
}
