<?php

use App\Models\User;
use App\Models\Admin;

test('people who are not admins are told the admin is not there', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create())
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('admin.users.index'))
        ->assertNotFound();
});

test('an admin without two-factor is sent to turn it on first', function () {
    $admin = User::factory()->create();
    $admin->admin()->create();

    $this->actingAs($admin)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('admin.users.index'))
        ->assertRedirectContains('/settings/security')
        ->assertSessionHas('warning', 'Turn on two-factor sign-in to open the admin.');
});

test('the admin asks for the password again', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.users.index'))
        ->assertRedirect(route('password.confirm'));
});

test('an admin opens the admin, with the frame around it', function () {
    signedInAdmin();
    config(['app.deployed_at' => now()->subHours(2)->toIso8601String()]);

    $this->get(route('admin.home'))->assertInertia(fn ($page) => $page->component('admin/Overview'));

    $this->get(route('admin.users.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/Users')
            ->where('admin.me.name', 'Amara Okafor')
            ->where('admin.me.role', 'App owner')
            ->where('admin.counts.users', 1)
            ->where('admin.needs.unconfirmed', 0)
            ->whereNot('admin.system.deployedAt', null)
            ->where('auth.user.admin', true));
});

test('app:admin:add makes the first admin the app owner', function () {
    $user = User::factory()->create(['email' => 'amara@halcyon.studio']);

    $this->artisan('app:admin:add', ['email' => 'amara@halcyon.studio'])
        ->expectsOutputToContain('is the app owner')
        ->assertSuccessful();

    expect($user->fresh()->isAdmin())->toBeTrue()
        ->and(Admin::query()->sole()->isOwner())->toBeTrue();
});

test('app:admin:add says so when nobody has that email', function () {
    $this->artisan('app:admin:add', ['email' => 'nobody@halcyon.studio'])->assertFailed();

    expect(Admin::query()->count())->toBe(0);
});

test('the way back to the app opens the overview', function () {
    signedInAdmin();

    $this->get(route('admin.users.index'))
        ->assertInertia(fn ($page) => $page->where('admin.back', url('overview')));
});

test('no admin page sends a prop that hides the frame around it', function () {
    $admin = signedInAdmin();

    foreach ([route('admin.users.index'), route('admin.users.show', $admin), route('admin.audit')] as $url) {
        $this->get($url)->assertInertia(fn ($page) => $page
            ->where('admin.me.name', 'Amara Okafor')
            ->where('admin.counts.users', 1));
    }
});
