<?php

use App\Models\User;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Notifications\TwoFactorTurnedOff;
use Illuminate\Support\Facades\Notification;
use Illuminate\Auth\Notifications\ResetPassword;

/**
 * A signed-in session of theirs on another device.
 */
function sessionOf(User $user): string
{
    $id = Str::random(40);

    DB::table('sessions')->insert([
        'id'            => $id,
        'user_id'       => $user->id,
        'ip_address'    => '102.89.34.10',
        'user_agent'    => 'Mozilla/5.0',
        'payload'       => '',
        'last_activity' => now()->getTimestamp(),
    ]);

    return $id;
}

test('the list has everyone, with tabs, search and filters', function () {
    signedInAdmin();
    User::factory()->create([
        'name'  => 'Kofi Mensah',
        'email' => 'kofi@halcyon.studio',
    ]);
    User::factory()->unverified()->create(['name' => 'Ngozi Eze']);
    User::factory()->withTwoFactor()->create(['name' => 'Zainab Musa']);

    $this->get(route('admin.users.index'))
        ->assertInertia(fn ($page) => $page
            ->has('users.data', 4)
            ->where('users.meta.total', 4)
            ->where('counts.everyone', 4)
            ->where('counts.unconfirmed', 1)
            ->where('counts.admins', 1));

    $this->get(route('admin.users.index', ['search' => 'kofi@']))
        ->assertInertia(fn ($page) => $page
            ->has('users.data', 1)
            ->where('users.data.0.name', 'Kofi Mensah')
            ->where('users.data.0.ways', ['Email']));

    $this->get(route('admin.users.index', ['show' => 'unconfirmed']))
        ->assertInertia(fn ($page) => $page
            ->where('tab', 'unconfirmed')
            ->has('users.data', 1)
            ->where('users.data.0.tag', 'unconfirmed'));

    $this->get(route('admin.users.index', ['two_factor' => 'on']))
        ->assertInertia(fn ($page) => $page->has('users.data', 2));
});

test('the list comes out as a CSV, filtered the same way', function () {
    signedInAdmin();
    User::factory()->create(['email' => 'kofi@halcyon.studio']);
    User::factory()->unverified()->create(['email' => 'ngozi@brightlane.co']);

    $csv = $this->get(route('admin.users.export', ['show' => 'unconfirmed']))
        ->assertOk()
        ->streamedContent();

    expect($csv)->toContain('ngozi@brightlane.co')
        ->and($csv)->not->toContain('kofi@halcyon.studio');
});

test('a person\'s page has who they are, what happened and the notes', function () {
    $admin = signedInAdmin();
    $kofi = User::factory()->create(['name' => 'Kofi Mensah']);
    $kofi->adminNotes()->create([
        'author_id' => $admin->id,
        'body'      => 'Wants a call before any change to the Mensah & Co plan.',
    ]);

    $this->get(route('admin.users.show', $kofi))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/User')
            ->where('user.name', 'Kofi Mensah')
            ->where('notes.0.by', 'Amara Okafor')
            ->where('history.0.text', fn (string $text) => $text !== '')
            ->where('deleteBlocked', null)
            ->where('canSuspend', true));
});

test('a note is added', function () {
    signedInAdmin();
    $kofi = User::factory()->create();

    $this->post(route('admin.users.notes.store', $kofi), ['body' => 'Happy to test new features.'])
        ->assertSessionHas('success', 'Note added.');

    expect($kofi->adminNotes()->sole()->body)->toBe('Happy to test new features.');
});

test('suspending signs someone out everywhere and keeps them out, until it is lifted', function () {
    config(['session.driver' => 'database']);
    $admin = signedInAdmin();
    $adaeze = User::factory()->create(['name' => 'Adaeze Braithwaite']);
    $other = sessionOf($adaeze);

    $this->post(route('admin.users.suspension.store', $adaeze), ['reason' => 'Payment dispute, waiting on the bank'])
        ->assertSessionHas('success');

    expect($adaeze->fresh()->isSuspended())->toBeTrue()
        ->and(DB::table('sessions')->where('id', $other)->exists())->toBeFalse()
        ->and(AdminAudit::query()->sole())
        ->kind->toBe(AuditKind::Lock)
        ->text->toBe('Suspended Adaeze Braithwaite')
        ->reason->toBe('Payment dispute, waiting on the bank')
        ->admin_id->toBe($admin->id)
        ->user_id->toBe($adaeze->id);

    // Signed in somewhere the sessions table did not know about, they are signed out on their next step.
    $this->actingAs($adaeze)
        ->get(route('overview'))
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->actingAs($admin)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->delete(route('admin.users.suspension.destroy', $adaeze))
        ->assertSessionHas('success');

    expect($adaeze->fresh()->isSuspended())->toBeFalse();
});

test('suspending needs a reason, and admins can\'t be suspended', function () {
    signedInAdmin();
    $kofi = User::factory()->create();
    $zainab = User::factory()->admin()->create();

    $this->post(route('admin.users.suspension.store', $kofi), ['reason' => ''])
        ->assertSessionHasErrors('reason');
    $this->post(route('admin.users.suspension.store', $zainab), ['reason' => 'Testing'])
        ->assertSessionHasErrors('reason');

    expect($kofi->fresh()->isSuspended())->toBeFalse()
        ->and($zainab->fresh()->isSuspended())->toBeFalse();
});

test('a password reset link is sent and noted in the log', function () {
    Notification::fake();
    signedInAdmin();
    $ngozi = User::factory()->create(['name' => 'Ngozi Eze']);

    $this->post(route('admin.users.password-reset', $ngozi))->assertSessionHas('success');

    Notification::assertSentTo($ngozi, ResetPassword::class);
    expect(AdminAudit::query()->sole()->text)->toBe('Sent a password reset link to Ngozi Eze');
});

test('two-factor is turned off with a reason, and they are told', function () {
    Notification::fake();
    signedInAdmin();
    $tunde = User::factory()->withTwoFactor()->create(['name' => 'Tunde Bakare']);

    $this->delete(route('admin.users.two-factor.destroy', $tunde), ['reason' => 'Lost his phone, checked ID on a call'])
        ->assertSessionHas('success');

    expect($tunde->fresh()->hasTwoFactor())->toBeFalse()
        ->and(AdminAudit::query()->sole()->reason)->toBe('Lost his phone, checked ID on a call');
    Notification::assertSentTo($tunde, TwoFactorTurnedOff::class);
});

test('an account is deleted with a reason, and the log keeps the entry', function () {
    signedInAdmin();
    $esi = User::factory()->create([
        'name'  => 'Esi Owusu',
        'email' => 'esi@kente.works',
    ]);

    $this->delete(route('admin.users.destroy', $esi), ['reason' => 'Asked us to, ticket 1042'])
        ->assertRedirect(route('admin.users.index'));

    expect(User::query()->whereKey($esi->id)->exists())->toBeFalse()
        ->and(AdminAudit::query()->sole())
        ->text->toBe('Deleted the account of Esi Owusu, esi@kente.works')
        ->user_id->toBeNull();
});
// @kit teams

test('an account that owns a team with other people in it is not deleted', function () {
    signedInAdmin();
    $kofi = User::factory()->create();
    User::factory()->inTeam($kofi->currentTeam)->create();

    $this->get(route('admin.users.show', $kofi))
        ->assertInertia(fn ($page) => $page
            ->where('deleteBlocked', "Owns {$kofi->currentTeam->name}: move it to someone first.")
            ->has('teams', 1));

    $this->delete(route('admin.users.destroy', $kofi), ['reason' => 'Asked us to'])
        ->assertSessionHasErrors('reason');

    expect($kofi->fresh())->not->toBeNull();
});
// @end

test('admins add and remove other admins, but the app owner stays', function () {
    $owner = signedInAdmin();
    $zainab = User::factory()->withTwoFactor()->create(['name' => 'Zainab Musa']);

    $this->post(route('admin.users.admin.store', $zainab))->assertSessionHas('success');

    expect($zainab->fresh()->isAdmin())->toBeTrue()
        ->and($zainab->fresh()->admin->added_by)->toBe($owner->id);

    $this->delete(route('admin.users.admin.destroy', $owner))->assertSessionHasErrors('admin');
    $this->delete(route('admin.users.admin.destroy', $zainab))->assertSessionHas('success');

    expect($zainab->fresh()->isAdmin())->toBeFalse()
        ->and($owner->fresh()->isAdmin())->toBeTrue()
        ->and(AdminAudit::query()->pluck('text')->all())->toBe(['Made Zainab Musa an admin', 'Removed Zainab Musa as an admin']);
});

test('⌘K finds people by name or email', function () {
    signedInAdmin();
    $kofi = User::factory()->create([
        'name'  => 'Kofi Mensah',
        'email' => 'kofi@halcyon.studio',
    ]);

    $this->getJson(route('admin.search', ['q' => 'halcyon']))
        ->assertOk()
        ->assertJsonPath('0.label', 'Kofi Mensah')
        ->assertJsonPath('0.href', route('admin.users.show', $kofi));
});
