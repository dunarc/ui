<?php

use App\Models\User;
use App\Enums\NotificationTopic;
use Inertia\Testing\AssertableInertia;

test('a section opened on its own shows over the overview', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('settings.show', 'profile'))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Overview')
            ->where('settings.section', 'profile')
            ->where('settings.from', route('overview'))
            ->where('settings.profile.verified', true)
            ->has('settings.security.passwordRules'));
});

test('it shows over the page it was opened from, and keeps it for a reload', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $from = route('overview', ['tab' => 'recent']);

    $this
        ->get(route('settings.show', 'security'), ['referer' => $from])
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Overview')
            ->where('settings.from', $from));

    $this->get(route('settings.show', 'appearance'))
        ->assertInertia(fn (AssertableInertia $page) => $page->where('settings.from', $from));
});

test('a page on another site is not shown behind it', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('settings.show', 'profile'), ['referer' => 'https://example.com/overview'])
        ->assertInertia(fn (AssertableInertia $page) => $page->where('settings.from', route('overview')));
});

test('settings with no section show the menu on phones', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('settings.show'))
        ->assertInertia(fn (AssertableInertia $page) => $page->where('settings.section', ''));
});

test('an unknown section is not found', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('settings.show', 'billing-history'))
        ->assertNotFound();
});

test('people who are not signed in are sent to sign in', function () {
    $this->get(route('settings.show', 'profile'))->assertRedirect(route('login'));
});

test('appearance is saved on the account and drawn on the first paint', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patchJson(route('settings.appearance.update'), [
            'theme'   => 'dark',
            'accent'  => '#0E7C66',
            'density' => 'compact',
        ])
        ->assertOk()
        ->assertJson([
            'theme'   => 'dark',
            'accent'  => '#0E7C66',
            'motion'  => 'subtle',
            'density' => 'compact',
        ]);

    $this->get(route('overview'))
        ->assertSee('class="dark"', false)
        ->assertSee('data-density="compact"', false)
        ->assertSee('--chosen-accent: #0E7C66', false);
});

test('appearance takes only known choices', function () {
    $this->actingAs(User::factory()->create())
        ->patchJson(route('settings.appearance.update'), [
            'theme'  => 'sepia',
            'accent' => 'red',
        ])
        ->assertJsonValidationErrors(['theme', 'accent']);
});

test('notification choices are saved, and the rest keep their defaults', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patchJson(route('settings.notifications.update'), [
            'topics'  => ['mention' => ['email' => false]],
            'summary' => 'weekdays',
        ])
        ->assertOk()
        ->assertJsonPath('topics.mention', [
            'email' => false,
            'app'   => true,
        ])
        ->assertJsonPath('topics.status.email', false)
        ->assertJsonPath('summary', 'weekdays');

    expect($user->fresh()->wantsNotification(NotificationTopic::Mention, 'email'))->toBeFalse()
        ->and($user->fresh()->wantsNotification(NotificationTopic::Comment, 'email'))->toBeTrue();
});
