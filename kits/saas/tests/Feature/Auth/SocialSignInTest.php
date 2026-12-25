<?php

use App\Models\User;
use App\Enums\SocialProvider;
use App\Models\SocialAccount;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as OAuthUser;

/**
 * Makes Google send this person back, as Socialite would.
 */
function returnFromGoogle(string $id = 'g-123', ?string $email = 'amara@halcyon.studio'): void
{
    $account = (new OAuthUser)->map([
        'id'       => $id,
        'name'     => 'Amara Okafor',
        'email'    => $email,
        'nickname' => 'amaraokafor',
        'avatar'   => null,
    ])->setToken('token')->setRefreshToken('refresh')->setExpiresIn(3600);

    Socialite::shouldReceive('driver->user')->andReturn($account);
}

test('a provider without its keys explains what to add', function () {
    config(['services.google.client_id' => null]);

    $this->get(route('social.redirect', 'google'))
        ->assertRedirect(route('login'))
        ->assertSessionHas('error', fn (string $message) => str_contains($message, '.env'));
});

test('a provider with its keys sends people to sign in there', function () {
    config([
        'services.google.client_id'     => 'id',
        'services.google.client_secret' => 'secret',
    ]);

    $this->get(route('social.redirect', 'google'))
        ->assertRedirect()
        ->assertRedirectContains('accounts.google.com');
});

test('an unknown provider is not found', function () {
    $this->get('/auth/myspace/redirect')->assertNotFound();
});

test('a new person gets an account, already verified', function () {
    returnFromGoogle();

    $this->get(route('social.callback', 'google'))->assertRedirect(config('fortify.home'));

    $user = User::query()->where('email', 'amara@halcyon.studio')->firstOrFail();

    $this->assertAuthenticatedAs($user);
    expect($user->hasVerifiedEmail())->toBeTrue();
    expect(SocialAccount::query()->where('user_id', $user->id)->first())
        ->provider->toBe(SocialProvider::Google)
        ->token->toBe('token');
});

test('a linked account signs its person in', function () {
    $user = User::factory()->create();
    SocialAccount::create([
        'user_id'     => $user->id,
        'provider'    => SocialProvider::Google,
        'provider_id' => 'g-123',
    ]);
    returnFromGoogle(email: 'another@example.com');

    $this->get(route('social.callback', 'google'))->assertRedirect(config('fortify.home'));

    $this->assertAuthenticatedAs($user);
});

test('an email that already has an account is not linked without its password', function () {
    $user = User::factory()->create(['email' => 'amara@halcyon.studio']);
    returnFromGoogle();

    $this->get(route('social.callback', 'google'))->assertRedirect(route('social.connect'));

    $this->assertGuest();
    $this->get(route('social.connect'))
        ->assertInertia(fn ($page) => $page->component('auth/ConnectAccount')->where('email', 'amara@halcyon.studio'));

    $this->post(route('social.connect.store'), ['password' => 'wrong'])
        ->assertSessionHasErrors('password');
    $this->assertGuest();

    $this->post(route('social.connect.store'), ['password' => 'password'])
        ->assertRedirect(config('fortify.home'));
    $this->assertAuthenticatedAs($user);
    $linked = SocialAccount::query()
        ->where('user_id', $user->id)
        ->where('provider', 'google')
        ->exists();

    expect($linked)->toBeTrue();
});

test('the connect page needs a sign-in waiting', function () {
    $this->get(route('social.connect'))->assertRedirect(route('login'));
});

test('people with two-factor are still asked for a code', function () {
    $user = User::factory()->create([
        'two_factor_secret'         => encrypt('secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['code'])),
        'two_factor_confirmed_at'   => now(),
    ]);
    SocialAccount::create([
        'user_id'     => $user->id,
        'provider'    => SocialProvider::Google,
        'provider_id' => 'g-123',
    ]);
    returnFromGoogle();

    $this->get(route('social.callback', 'google'))->assertRedirect(route('two-factor.login'));

    $this->assertGuest();
});

test('an account with no email is turned away', function () {
    returnFromGoogle(email: null);

    $this->get(route('social.callback', 'google'))
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');

    $this->assertGuest();
});

test('a failed return from the provider is explained', function () {
    Socialite::shouldReceive('driver->user')->andThrow(new RuntimeException('Invalid state'));

    $this->get(route('social.callback', 'google'))
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');
});
