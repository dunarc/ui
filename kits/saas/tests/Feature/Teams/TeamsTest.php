<?php

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Project;
use App\Models\TeamAddress;
use App\Notifications\TeamDeleted;
use Illuminate\Support\Facades\Notification;

test('everyone gets a team of their own when they sign up', function () {
    $this->post(route('register.store'), [
        'name'                  => 'Amara Okafor',
        'email'                 => 'amara@example.com',
        'password'              => 'a long password 1',
        'password_confirmation' => 'a long password 1',
    ]);

    $user = User::query()->where('email', 'amara@example.com')->sole();
    expect($user->currentTeam->name)->toBe("Amara's team")
        ->and($user->currentTeam->slug)->toBe('amaras-team')
        ->and($user->owns($user->currentTeam))->toBeTrue();
});

test('the app opens on the overview of the team the person last had open', function () {
    $user = User::factory()->create();
    $other = Team::factory()->ownedBy(User::factory()->create())->create();
    $other->members()->attach($user, ['role' => TeamRole::Member->value]);
    $user->switchTeam($other);

    $this->actingAs($user)->get('/overview')->assertRedirect("/{$other->slug}/overview");
});

test('a new team gets an address from its name and opens on its Members section', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);

    $this->actingAs($user)
        ->post(route('teams.store'), ['name' => 'Halcyon Studio'])
        ->assertRedirect('/halcyon-studio/settings/members')
        ->assertSessionHas('success', 'Halcyon Studio is ready.');

    $team = Team::query()->where('slug', 'halcyon-studio')->sole();
    expect($user->fresh()->current_team_id)->toBe($team->id)
        ->and($user->fresh()->owns($team))->toBeTrue();
});

test('an address the app uses, or another team has, is turned down with another to try', function () {
    $user = User::factory()->create();
    Team::factory()->create(['slug' => 'halcyon']);

    $this->actingAs($user)
        ->post(route('teams.store'), [
            'name' => 'Halcyon',
            'slug' => 'settings',
        ])
        ->assertSessionHasErrors(['slug' => 'The app uses this word. Pick another.']);

    $this->actingAs($user)
        ->post(route('teams.store'), [
            'name' => 'Halcyon',
            'slug' => 'halcyon',
        ])
        ->assertSessionHasErrors(['slug' => 'Another team has this address. Try halcyon-2.']);

    $this->actingAs($user)
        ->getJson(route('teams.address', ['slug' => 'halcyon']))
        ->assertExactJson([
            'available' => false,
            'message'   => 'Another team has this address. Try halcyon-2.',
        ]);

    $this->actingAs($user)
        ->getJson(route('teams.address', ['slug' => 'acme']))
        ->assertExactJson([
            'available' => true,
            'message'   => null,
        ]);
});

test('a team\'s own address is free for it in Settings, so saving the name alone works', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->getJson(route('teams.address', [
            'slug' => $team->slug,
            'team' => $team->slug,
        ]))
        ->assertJson(['available' => true]);

    $this->actingAs($user)
        ->patch(route('settings.team.update'), [
            'name' => 'Halcyon',
            'slug' => $team->slug,
        ])
        ->assertSessionHasNoErrors();

    expect($team->fresh()->name)->toBe('Halcyon');
});

test('a new address keeps the old one working for a while, then lets it go', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $old = $team->slug;

    $this->actingAs($user)
        ->patch(route('settings.team.update'), [
            'name' => 'Halcyon',
            'slug' => 'halcyon',
        ])
        ->assertRedirect('/halcyon/settings/general');

    $this->actingAs($user)
        ->get("/{$old}/projects?view=all")
        ->assertRedirect('/halcyon/projects?view=all')
        ->assertStatus(301);

    $this->travel(config('teams.old_address_days') + 1)->days();

    $this->actingAs($user)->get("/{$old}/projects")->assertNotFound();
    expect(TeamAddress::query()->where('slug', $old)->exists())->toBeTrue();
});

test('opening another team\'s address switches to it, and a team someone is not in is not found', function () {
    $user = User::factory()->create();
    $mine = $user->currentTeam;
    $other = Team::factory()->ownedBy(User::factory()->create())->create();

    $this->actingAs($user)->get("/{$other->slug}/overview")->assertNotFound();

    $other->members()->attach($user, ['role' => TeamRole::Member->value]);
    $user->forgetTeamRoles();

    $this->actingAs($user)->get("/{$other->slug}/overview")->assertOk();
    expect($user->fresh()->current_team_id)->toBe($other->id);

    $this->actingAs($user)->get("/{$mine->slug}/overview")->assertOk();
    expect($user->fresh()->current_team_id)->toBe($mine->id);
});

test('every page shares the teams for the switcher, with the one open first among them', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $other = Team::factory()->ownedBy(User::factory()->create())->create(['name' => 'Acme']);
    $other->members()->attach($user, ['role' => TeamRole::Admin->value]);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('team.current.name', "Amara's team")
            ->where('team.current.role', 'owner')
            ->has('team.teams', 2));
});

test('only the owner can delete a team, by typing its name, and its projects go with it', function () {
    Notification::fake();
    $owner = User::factory()->create();
    $team = Team::factory()->ownedBy($owner)->create(['name' => 'Halcyon']);
    $owner->switchTeam($team);
    $admin = User::factory()->inTeam($team, TeamRole::Admin)->create();
    Project::factory()->for($owner, 'owner')->count(2)->create(['team_id' => $team->id]);

    $this->actingAs($admin)
        ->delete(route('settings.team.destroy'), ['name' => 'Halcyon'])
        ->assertForbidden();

    $this->actingAs($owner)
        ->delete(route('settings.team.destroy'), ['name' => 'halcyon'])
        ->assertSessionHasErrors(['name' => 'Type the team\'s name as it is written.']);

    $this->actingAs($owner)
        ->delete(route('settings.team.destroy'), ['name' => 'Halcyon'])
        ->assertRedirect(config('fortify.home'))
        ->assertSessionHas('success', 'Halcyon was deleted.');

    expect(Team::query()->whereKey($team->id)->exists())->toBeFalse()
        ->and(Project::withTrashed()->where('team_id', $team->id)->count())->toBe(0);
    Notification::assertSentTo($admin, TeamDeleted::class);
    Notification::assertNotSentTo($owner, TeamDeleted::class);
});

test('members cannot change the team, and admins can', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $member = User::factory()->inTeam($team)->create();
    $admin = User::factory()->inTeam($team, TeamRole::Admin)->create();

    $this->actingAs($member)
        ->patch(route('settings.team.update'), [
            'name' => 'Renamed',
            'slug' => $team->slug,
        ])
        ->assertForbidden();
    $this->actingAs($admin)
        ->patch(route('settings.team.update'), [
            'name' => 'Renamed',
            'slug' => $team->slug,
        ])
        ->assertSessionHasNoErrors();

    expect($team->fresh()->name)->toBe('Renamed');
});

test('Settings has General and Members sections with the team in them', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    User::factory()->inTeam($user->currentTeam, TeamRole::Admin)->create(['name' => 'Zainab Musa']);

    $this->actingAs($user)
        ->get(route('settings.show', 'members'))
        ->assertInertia(fn ($page) => $page
            ->where('settings.section', 'members')
            ->has('settings.members.members', 2)
            ->where('settings.members.members.0.name', 'Amara Okafor')
            ->where('settings.members.members.0.role', 'owner'));

    $this->actingAs($user)
        ->get(route('settings.show', 'general'))
        ->assertInertia(fn ($page) => $page
            ->where('settings.team.name', "Amara's team"));
});
