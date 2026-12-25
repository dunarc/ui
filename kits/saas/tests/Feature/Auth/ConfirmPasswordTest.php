<?php

use App\Models\User;

test('the confirm-password page shows', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('password.confirm'))
        ->assertInertia(fn ($page) => $page->component('auth/ConfirmPassword'));
});

test('the right password is confirmed', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('password.confirm.store'), ['password' => 'password'])
        ->assertSessionHasNoErrors();
});

test('a wrong password is not', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('password.confirm.store'), ['password' => 'wrong'])
        ->assertSessionHasErrors('password');
});
