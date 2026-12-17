<?php

use App\Models\User;
use Database\Seeders\DemoSeeder;

test('the demo command loads the sample people', function () {
    $this->artisan('app:demo:load')->assertSuccessful();

    expect(User::query()->pluck('email')->all())->toEqualCanonicalizing(array_column(DemoSeeder::PEOPLE, 'email'));
});

test('loading it twice changes nothing', function () {
    $this->artisan('app:demo:load')->assertSuccessful();
    $this->artisan('app:demo:load')->assertSuccessful();

    expect(User::query()->count())->toBe(count(DemoSeeder::PEOPLE));
});

test('a new app starts empty, because the database seeder leaves the demo out', function () {
    $this->seed();

    expect(User::query()->where('email', 'amara@halcyon.studio')->exists())->toBeFalse();
});
