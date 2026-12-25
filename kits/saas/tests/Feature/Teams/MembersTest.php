<?php

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Project;
use App\Models\TeamInvitation;
use App\Notifications\MemberJoined;
use App\Notifications\InvitedToTeam;
use App\Notifications\OwnershipTransferred;
use Illuminate\Support\Facades\Notification;

function team(string $name = 'Halcyon'): array
{
    $owner = User::factory()->create(['name' => 'Amara Okafor']);
    $team = Team::factory()->ownedBy($owner)->create(['name' => $name]);
    $owner->switchTeam($team);
    $owner->forgetTeamRoles();

    return [$team, $owner];
}

/**
 * Invites someone and gives back the link's token, as the email carries it.
 */
function invite(User $by, string $email, TeamRole $role = TeamRole::Member): string
{
    Notification::fake();
    test()->actingAs($by)->post(route('settings.invitations.store'), [
        'emails' => [$email],
        'role'   => $role->value,
    ]);

    $token = '';
    Notification::assertSentOnDemand(InvitedToTeam::class, function (InvitedToTeam $sent) use (&$token) {
        $token = $sent->token;

        return true;
    });

    return $token;
}

test('owners and admins change roles, but the owner keeps theirs', function () {
    [$team, $owner] = team();
    $admin = User::factory()->inTeam($team, TeamRole::Admin)->create();
    $member = User::factory()->inTeam($team)->create(['name' => 'Kofi Mensah']);

    $this->actingAs($member)
        ->patch(route('settings.members.update', $admin), ['role' => 'member'])
        ->assertForbidden();

    $this->actingAs($admin)
        ->patch(route('settings.members.update', $member), ['role' => 'admin'])
        ->assertSessionHas('success', 'Kofi Mensah is now an Admin.');
    expect($member->fresh()->roleIn($team))->toBe(TeamRole::Admin);

    $this->actingAs($admin)
        ->patch(route('settings.members.update', $owner), ['role' => 'member'])
        ->assertForbidden();
    $this->actingAs($owner)
        ->patch(route('settings.members.update', $member), ['role' => 'owner'])
        ->assertSessionHasErrors('role');
});

test('removing someone gives their projects to the person picked and takes them off the rest', function () {
    [$team, $owner] = team();
    $zainab = User::factory()->inTeam($team, TeamRole::Admin)->create();
    $kofi = User::factory()->inTeam($team)->create(['name' => 'Kofi Mensah']);
    $theirs = Project::factory()->for($kofi, 'owner')->create(['team_id' => $team->id]);
    $other = Project::factory()->for($owner, 'owner')->create(['team_id' => $team->id]);
    $other->members()->attach($kofi);

    $this->actingAs($owner)
        ->delete(route('settings.members.destroy', $kofi), ['give_to' => $zainab->id])
        ->assertSessionHas('success', 'Kofi Mensah was removed from Halcyon.');

    expect($team->hasMember($kofi))->toBeFalse()
        ->and($theirs->fresh()->owner_id)->toBe($zainab->id)
        ->and($other->members()->count())->toBe(0)
        ->and($kofi->fresh()->current_team_id)->not->toBe($team->id);
});

test('nobody removes the owner', function () {
    [$team, $owner] = team();
    $admin = User::factory()->inTeam($team, TeamRole::Admin)->create();

    $this->actingAs($admin)->delete(route('settings.members.destroy', $owner))->assertForbidden();
});

test('the owner gives the team to someone else with their password, and becomes an admin', function () {
    Notification::fake();
    [$team, $owner] = team();
    $zainab = User::factory()->inTeam($team)->create(['name' => 'Zainab Musa']);

    $this->actingAs($owner)
        ->put(route('settings.team.owner.update'), [
            'user_id'  => $zainab->id,
            'password' => 'wrong',
        ])
        ->assertSessionHasErrors(['password' => 'That is not your password.']);

    $this->actingAs($owner)
        ->put(route('settings.team.owner.update'), [
            'user_id'  => $zainab->id,
            'password' => 'password',
        ])
        ->assertSessionHas('success', 'Zainab Musa now owns Halcyon.');

    expect($zainab->fresh()->roleIn($team))->toBe(TeamRole::Owner)
        ->and($owner->fresh()->roleIn($team))->toBe(TeamRole::Admin);
    Notification::assertSentTo($zainab, OwnershipTransferred::class);
});

test('members leave a team, but the owner gives it away first', function () {
    [$team, $owner] = team();
    $kofi = User::factory()->inTeam($team)->create();
    $project = Project::factory()->for($kofi, 'owner')->create(['team_id' => $team->id]);

    $this->actingAs($owner)->delete(route('settings.team.leave'))->assertForbidden();

    $this->actingAs($kofi)
        ->delete(route('settings.team.leave'))
        ->assertRedirect(config('fortify.home'))
        ->assertSessionHas('success', 'You left Halcyon.');

    expect($team->hasMember($kofi))->toBeFalse()
        ->and($project->fresh()->owner_id)->toBe($owner->id);
});

test('invites go to each address once, and people already in the team are named', function () {
    Notification::fake();
    [$team, $owner] = team();
    User::factory()->inTeam($team)->create(['email' => 'kofi@halcyon.studio']);

    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['zainab@halcyon.studio', 'Kofi@halcyon.studio', 'ifeoma@halcyon.studio'],
            'role'   => 'admin',
        ])
        ->assertSessionHas('success', 'Invites sent to 2 people. kofi@halcyon.studio is already in the team.');

    $pending = TeamInvitation::query()->pending()->pluck('email')->all();

    expect($pending)->toEqualCanonicalizing(['zainab@halcyon.studio', 'ifeoma@halcyon.studio']);
    Notification::assertSentOnDemandTimes(InvitedToTeam::class, 2);

    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['not an email'],
            'role'   => 'member',
        ])
        ->assertSessionHasErrors('emails.0');
    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['a@b.co'],
            'role'   => 'owner',
        ])
        ->assertSessionHasErrors('role');
});

test('members cannot invite people', function () {
    [$team] = team();
    $member = User::factory()->inTeam($team)->create();

    $this->actingAs($member)
        ->post(route('settings.invitations.store'), [
            'emails' => ['a@b.co'],
            'role'   => 'member',
        ])
        ->assertForbidden();
});

test('an invite is sent again with a new link, and a cancelled one no longer opens', function () {
    [$team, $owner] = team();
    $first = invite($owner, 'zainab@halcyon.studio');
    $invitation = TeamInvitation::query()->sole();

    Notification::fake();
    $this->actingAs($owner)
        ->post(route('settings.invitations.resend', $invitation))
        ->assertSessionHas('success', 'Invite sent again to zainab@halcyon.studio.');
    Notification::assertSentOnDemandTimes(InvitedToTeam::class, 1);

    $this->get(route('invites.show', $first))
        ->assertInertia(fn ($page) => $page->where('state', 'unknown'));

    $this->actingAs($owner)
        ->delete(route('settings.invitations.destroy', $invitation))
        ->assertSessionHas('success', 'The invite to zainab@halcyon.studio was cancelled.');
    expect(TeamInvitation::query()->pending()->count())->toBe(0);
});

test('the invite page says what to do next for each visitor', function () {
    [$team, $owner] = team();
    $token = invite($owner, 'zainab@halcyon.studio');
    auth()->logout();

    $this->get(route('invites.show', $token))->assertInertia(fn ($page) => $page
        ->component('auth/Invite')
        ->where('state', 'sign-up')
        ->where('invite.team.name', 'Halcyon')
        ->where('invite.email', 'zainab@halcyon.studio'));

    $zainab = User::factory()->create(['email' => 'zainab@halcyon.studio']);
    $this->get(route('invites.show', $token))
        ->assertInertia(fn ($page) => $page->where('state', 'sign-in'));
    $this->actingAs($zainab)
        ->get(route('invites.show', $token))
        ->assertInertia(fn ($page) => $page->where('state', 'join'));
    $this->actingAs(User::factory()->create())
        ->get(route('invites.show', $token))
        ->assertInertia(fn ($page) => $page->where('state', 'other'));

    $this->travel(8)->days();
    $this->get(route('invites.show', $token))
        ->assertInertia(fn ($page) => $page->where('state', 'expired'));
    $this->get(route('invites.show', 'nothing-like-it'))
        ->assertInertia(fn ($page) => $page->where('state', 'unknown'));
});

test('joining from the invite opens the team and tells the people who run it', function () {
    [$team, $owner] = team();
    $token = invite($owner, 'zainab@halcyon.studio', TeamRole::Admin);
    $zainab = User::factory()->create(['email' => 'zainab@halcyon.studio']);

    Notification::fake();
    $this->actingAs($zainab)
        ->post(route('invites.accept', $token))
        ->assertRedirect("/{$team->slug}/overview")
        ->assertSessionHas('success', 'You joined Halcyon.');

    expect($zainab->fresh()->roleIn($team))->toBe(TeamRole::Admin)
        ->and($zainab->fresh()->current_team_id)->toBe($team->id);
    Notification::assertSentTo($owner, MemberJoined::class);

    $this->actingAs($zainab)
        ->get(route('invites.show', $token))
        ->assertInertia(fn ($page) => $page->where('state', 'used'));
});

test('someone else signed in cannot take the invite', function () {
    [$team, $owner] = team();
    $token = invite($owner, 'zainab@halcyon.studio');
    $kofi = User::factory()->create();

    $this->actingAs($kofi)
        ->post(route('invites.accept', $token))
        ->assertRedirect(route('invites.show', $token));
    expect($team->hasMember($kofi))->toBeFalse();
});

test('signing up from an invite joins that team instead of making one, with the email confirmed', function () {
    [$team, $owner] = team();
    $token = invite($owner, 'zainab@halcyon.studio');
    auth()->logout();

    $this->get(route('invites.show', $token));
    $this->post(route('register.store'), [
        'name'                  => 'Zainab Musa',
        'email'                 => 'zainab@halcyon.studio',
        'password'              => 'a long password 1',
        'password_confirmation' => 'a long password 1',
    ]);

    $zainab = User::query()->where('email', 'zainab@halcyon.studio')->sole();
    expect($zainab->teams()->count())->toBe(1)
        ->and($zainab->current_team_id)->toBe($team->id)
        ->and($zainab->hasVerifiedEmail())->toBeTrue();
});

test('signing in from an invite joins the team', function () {
    [$team, $owner] = team();
    $token = invite($owner, 'zainab@halcyon.studio');
    $zainab = User::factory()->create(['email' => 'zainab@halcyon.studio']);
    auth()->logout();

    $this->get(route('invites.show', $token));
    $this->post(route('login.store'), [
        'email'    => 'zainab@halcyon.studio',
        'password' => 'password',
    ]);

    expect($team->hasMember($zainab))->toBeTrue()
        ->and($zainab->fresh()->current_team_id)->toBe($team->id);
});

test('deleting an account gives each team it owns to an admin, and a team of one goes with it', function () {
    [$team, $owner] = team();
    $zainab = User::factory()->inTeam($team, TeamRole::Admin)->create();
    $alone = $owner->teams()->whereKeyNot($team->id)->sole();
    $owner->switchTeam($team);

    $this->actingAs($owner)
        ->delete(route('settings.account.destroy'), [
            'email'    => $owner->email,
            'password' => 'password',
        ])
        ->assertRedirect(route('login'));

    expect($zainab->fresh()->roleIn($team))->toBe(TeamRole::Owner)
        ->and(Team::query()->whereKey($alone->id)->exists())->toBeFalse();
});

test('a new team\'s owner is asked to invite people, and its members are not', function () {
    [$team, $owner] = team();

    $this->actingAs($owner)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('setup.2.key', 'invite')
            ->where('setup.2.note', 'They get an email with a link to join Halcyon.')
            ->where('setup.2.done', false));

    $member = User::factory()->inTeam($team)->create();

    $this->actingAs($owner)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('setup.2.done', true));
    $this->actingAs($member)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('setup', fn ($steps) => ! $steps->contains('key', 'invite')));
});
