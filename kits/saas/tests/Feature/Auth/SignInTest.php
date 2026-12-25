<?php

use App\Models\User;

test('the sign-in page shows', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/Login')->where('canRegister', true));
});

test('people sign in with their email and password', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email'    => $user->email,
        'password' => 'password',
    ])->assertRedirect(config('fortify.home'));

    $this->assertAuthenticatedAs($user);
});

test('keep me signed in lasts 30 days', function () {
    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email'    => $user->email,
        'password' => 'password',
        'remember' => true,
    ]);
    $cookie = collect($response->headers->getCookies())->first(fn ($cookie) => str_starts_with($cookie->getName(), 'remember_web_'));

    expect($cookie)->not->toBeNull();
    expect($cookie->getExpiresTime())->toBeGreaterThan(now()->addDays(29)->timestamp)->toBeLessThan(now()->addDays(31)->timestamp);
});

test('a wrong password does not sign in', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email'    => $user->email,
        'password' => 'wrong',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('people with two-factor are asked for a code', function () {
    $user = User::factory()->create([
        'two_factor_secret'         => encrypt('secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['code'])),
        'two_factor_confirmed_at'   => now(),
    ]);

    $this->post(route('login.store'), [
        'email'    => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('two-factor.login'));

    $this->assertGuest();
    $this->get(route('two-factor.login'))
        ->assertInertia(fn ($page) => $page->component('auth/TwoFactorChallenge'));
});

test('people sign out', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('logout'))
        ->assertRedirect('/');

    $this->assertGuest();
});

test('the overview needs a signed-in person with a confirmed email', function () {
    $this->get(route('overview'))->assertRedirect(route('login'));

    $this->actingAs(User::factory()->unverified()->create())
        ->get(route('overview'))
        ->assertRedirect(route('verification.notice'));

    $this->actingAs(User::factory()->create())
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->component('Overview'));
});
