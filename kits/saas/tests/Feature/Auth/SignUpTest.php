<?php

use App\Models\User;

test('the sign-up page shows the password rules', function () {
    $this->get(route('register'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/Register')->has('passwordRules'));
});

test('people create an account', function () {
    $this->post(route('register.store'), [
        'name'     => 'Amara Okafor',
        'email'    => 'amara@halcyon.studio',
        'password' => 'a-long-password',
    ])->assertRedirect(route('overview', absolute: false));

    $this->assertAuthenticated();
    expect(User::query()->where('email', 'amara@halcyon.studio')->exists())->toBeTrue();
});

test('an email can have only one account', function () {
    User::factory()->create(['email' => 'amara@halcyon.studio']);

    $this->post(route('register.store'), [
        'name'     => 'Amara Okafor',
        'email'    => 'amara@halcyon.studio',
        'password' => 'a-long-password',
    ])->assertSessionHasErrors('email');
});
