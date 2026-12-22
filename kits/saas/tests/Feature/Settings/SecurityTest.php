<?php

use App\Models\User;
use Illuminate\Support\Str;
use App\Support\SettingsData;
use PragmaRX\Google2FA\Google2FA;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Notifications\AccountDeleted;
use Illuminate\Support\Facades\Notification;

/**
 * Another device signed in as this person.
 */
function signInElsewhere(User $user): string
{
    $id = Str::random(40);

    DB::table('sessions')->insert([
        'id'            => $id,
        'user_id'       => $user->id,
        'ip_address'    => '102.89.34.10',
        'user_agent'    => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1',
        'payload'       => '',
        'last_activity' => now()->getTimestamp(),
    ]);

    return $id;
}

test('the password is changed', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put(route('settings.password.update'), [
            'current_password'      => 'password',
            'password'              => 'a-new-Passw0rd!',
            'password_confirmation' => 'a-new-Passw0rd!',
        ])
        ->assertSessionHasNoErrors();

    expect(Hash::check('a-new-Passw0rd!', $user->fresh()->password))->toBeTrue();
});

test('changing the password needs the current one, and a new one', function () {
    $this->actingAs(User::factory()->create())
        ->put(route('settings.password.update'), [
            'current_password'      => 'wrong',
            'password'              => 'short',
            'password_confirmation' => 'short',
        ])
        ->assertSessionHasErrors(['current_password', 'password']);
});

test('changing the password can sign out the other devices', function () {
    config(['session.driver' => 'database']);
    $user = User::factory()->create();
    $other = signInElsewhere($user);

    $this->actingAs($user)
        ->put(route('settings.password.update'), [
            'current_password'      => 'password',
            'password'              => 'a-new-Passw0rd!',
            'password_confirmation' => 'a-new-Passw0rd!',
            'sign_out_others'       => true,
        ])
        ->assertSessionHasNoErrors();

    expect(DB::table('sessions')->where('id', $other)->exists())->toBeFalse();
});

test('someone who signs in with Google can set a password', function () {
    $user = User::factory()->withoutPassword()->create();

    $this->actingAs($user)
        ->post(route('settings.password.store'), [
            'password'              => 'a-new-Passw0rd!',
            'password_confirmation' => 'a-new-Passw0rd!',
        ])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->hasPassword())->toBeTrue();
});

test('a password cannot be set over one that exists', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('settings.password.store'), [
            'password'              => 'a-new-Passw0rd!',
            'password_confirmation' => 'a-new-Passw0rd!',
        ])
        ->assertForbidden();
});

test('one other device can be signed out', function () {
    $user = User::factory()->create();
    $other = signInElsewhere($user);
    $kept = signInElsewhere($user);

    $this->actingAs($user)
        ->delete(route('settings.devices.destroy', SettingsData::deviceKey($other)))
        ->assertSessionHas('success');

    expect(DB::table('sessions')->where('id', $other)->exists())->toBeFalse()
        ->and(DB::table('sessions')->where('id', $kept)->exists())->toBeTrue();
});

test('a device of someone else cannot be signed out', function () {
    $other = signInElsewhere(User::factory()->create());

    $this->actingAs(User::factory()->create())
        ->delete(route('settings.devices.destroy', SettingsData::deviceKey($other)))
        ->assertNotFound();

    expect(DB::table('sessions')->where('id', $other)->exists())->toBeTrue();
});

test('every other device can be signed out at once', function () {
    config(['session.driver' => 'database']);
    $user = User::factory()->create();
    $phone = signInElsewhere($user);
    $laptop = signInElsewhere($user);

    $this->actingAs($user)->delete(route('settings.devices.destroy-others'));

    expect(DB::table('sessions')->whereIn('id', [$phone, $laptop])->exists())->toBeFalse();
});

test('the authenticator app is replaced only once the new one works', function () {
    $user = User::factory()->withTwoFactor()->create();
    $old = $user->two_factor_secret;

    $this->actingAs($user)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->postJson(route('settings.authenticator.store'))
        ->assertOk()
        ->assertJsonStructure(['svg', 'secretKey']);

    expect($user->fresh()->two_factor_secret)->toBe($old);

    $this->putJson(route('settings.authenticator.update'), ['code' => '000000'])
        ->assertJsonValidationErrors('code');

    $secret = decrypt(session('two_factor.replacing'));
    $code = app(Google2FA::class)->getCurrentOtp($secret);

    $this->putJson(route('settings.authenticator.update'), ['code' => $code])->assertNoContent();

    expect(decrypt($user->fresh()->two_factor_secret))->toBe($secret)
        ->and(session('two_factor.replacing'))->toBeNull();
});

test('replacing the authenticator asks for the password first', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create())
        ->postJson(route('settings.authenticator.store'))
        ->assertStatus(423);
});

test('the account is deleted once its email is typed', function () {
    Notification::fake();
    $user = User::factory()->create(['email' => 'amara@halcyon.studio']);

    $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'email'    => 'amara@halcyon.studio',
            'password' => 'password',
        ])
        ->assertRedirect(route('login'));

    $this->assertGuest();
    expect(User::query()->find($user->id))->toBeNull();
    Notification::assertSentOnDemand(AccountDeleted::class);
});

test('the account is kept when the email typed is wrong', function () {
    $user = User::factory()->create(['email' => 'amara@halcyon.studio']);

    $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'email'    => 'amara@halcyon.studi',
            'password' => 'password',
        ])
        ->assertSessionHasErrors('email');

    expect($user->fresh())->not->toBeNull();
});
