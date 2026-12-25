<?php

use App\Models\User;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use App\Notifications\SignedInAsYou;
use Illuminate\Support\Facades\Notification;

beforeEach(fn () => Notification::fake());

/**
 * An admin signed in as this person, through the admin's own page.
 */
function signInAs(User $user, int $minutes = 30): User
{
    $admin = signedInAdmin();

    test()->post(route('admin.users.impersonation.store', $user), [
        'reason'  => 'Checking why the CSV import failed',
        'minutes' => $minutes,
    ])->assertSessionHasNoErrors();

    return $admin;
}

test('an admin signs in as someone, who is told by email, and it goes in the audit log', function () {
    $kofi = User::factory()->create(['name' => 'Kofi Mensah']);
    $admin = signInAs($kofi);

    $this->assertAuthenticatedAs($kofi);
    Notification::assertSentTo($kofi, SignedInAsYou::class);
    expect(AdminAudit::query()->sole())
        ->kind->toBe(AuditKind::SignedInAs)
        ->text->toBe('Signed in as Kofi Mensah for 30 minutes')
        ->reason->toBe('Checking why the CSV import failed')
        ->admin_id->toBe($admin->id);
});

test('a bar says who, why and until when, and the admin\'s password confirmation is gone', function () {
    $kofi = User::factory()->create(['name' => 'Kofi Mensah']);
    signInAs($kofi);

    $this->get(url('overview'))->assertSessionMissing('auth.password_confirmed_at');

    $this->followingRedirects()
        ->get(url('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('impersonating.name', 'Kofi Mensah')
            ->where('impersonating.admin.name', 'Amara Okafor')
            ->where('impersonating.reason', 'Checking why the CSV import failed')
            ->where('impersonating.secondsLeft', fn (int $seconds) => $seconds > 1700 && $seconds <= 1801));
});

test('back to admin signs the admin in again, still confirmed', function () {
    $kofi = User::factory()->create();
    $admin = signInAs($kofi);

    $this->post(route('impersonation.stop'))->assertRedirect(route('admin.users.show', $kofi));

    $this->assertAuthenticatedAs($admin);
    $this->get(route('admin.users.show', $kofi))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('impersonating', null));
});

test('it ends on its own when the time is up', function () {
    $kofi = User::factory()->create(['name' => 'Kofi Mensah']);
    $admin = signInAs($kofi, 15);

    $this->travel(16)->minutes();

    $this->get(url('overview'))
        ->assertRedirect(route('admin.users.show', $kofi))
        ->assertSessionHas('info', 'You are no longer signed in as Kofi Mensah.');
    $this->assertAuthenticatedAs($admin);
});

test('signing out goes back to the admin and leaves their remember me alone', function () {
    $kofi = User::factory()->create(['remember_token' => 'kofis-token']);
    $admin = signInAs($kofi);

    $this->post(route('logout'))->assertRedirect(route('admin.users.show', $kofi));

    $this->assertAuthenticatedAs($admin);
    expect($kofi->fresh()->remember_token)->toBe('kofis-token');
});

test('password, two-factor and email stay theirs', function () {
    $kofi = User::factory()->create();
    signInAs($kofi);
    $team = [];
    // @kit teams
    $team = ['team' => $kofi->currentTeam->slug];
    // @end

    $this->from('/back')
        ->put(route('settings.password.update', $team), [])
        ->assertRedirect('/back')
        ->assertSessionHas('error', "You can't do that while signed in as {$kofi->name}.");
    $this->from('/back')->post(route('two-factor.enable'))->assertSessionHas('error');
    $this->from('/back')->post(route('settings.email.store', $team), [])->assertSessionHas('error');
    $this->getJson(route('two-factor.recovery-codes'))->assertForbidden();
});

test('deleting is blocked', function () {
    $kofi = User::factory()->create();
    signInAs($kofi);
    $team = [];
    // @kit teams
    $team = ['team' => $kofi->currentTeam->slug];
    // @end

    $this->from('/back')->delete(route('settings.account.destroy', $team))->assertSessionHas('error');

    expect($kofi->fresh())->not->toBeNull();
});
// @kit billing

test('paying is blocked', function () {
    $kofi = User::factory()->create();
    signInAs($kofi);
    $team = [];
    // @kit teams
    $team = ['team' => $kofi->currentTeam->slug];
    // @end

    $this->from('/back')->post(route('billing.checkout.store', $team), [])
        ->assertRedirect('/back')
        ->assertSessionHas('error');
});
// @end
// @kit teams

test('looking around another of their teams does not change the one they open next', function () {
    $kofi = User::factory()->create();
    $own = $kofi->current_team_id;
    $other = User::factory()->create()->currentTeam;
    $other->members()->attach($kofi, ['role' => 'member']);
    signInAs($kofi);

    $this->get(route('overview', ['team' => $other->slug]))->assertOk();

    expect($kofi->fresh()->current_team_id)->toBe($own);
});
// @end

test('yourself, other admins, suspended and unconfirmed accounts can\'t be signed in as', function () {
    $admin = signedInAdmin();
    $other = User::factory()->admin()->create();
    $unconfirmed = User::factory()->unverified()->create();
    $suspended = User::factory()->create();
    $suspended->suspension()->create([
        'admin_id' => $admin->id,
        'reason'   => 'Payment dispute',
    ]);

    foreach ([$admin, $other, $unconfirmed, $suspended] as $user) {
        $this->post(route('admin.users.impersonation.store', $user), [
            'reason'  => 'Testing',
            'minutes' => 30,
        ])->assertSessionHasErrors('reason');
    }

    $this->assertAuthenticatedAs($admin);
    expect(AdminAudit::query()->count())->toBe(0);
});

test('a reason and one of the lengths are needed', function () {
    signedInAdmin();
    $kofi = User::factory()->create();

    $this->post(route('admin.users.impersonation.store', $kofi), [
        'reason'  => '',
        'minutes' => 240,
    ])->assertSessionHasErrors(['reason', 'minutes']);
});

test('an admin who is removed meanwhile is signed out, not back in', function () {
    $kofi = User::factory()->create();
    $admin = signInAs($kofi);
    $admin->admin()->delete();

    $this->post(route('impersonation.stop'))->assertRedirect(route('login'));

    $this->assertGuest();
});
