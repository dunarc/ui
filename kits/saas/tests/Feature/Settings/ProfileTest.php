<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\URL;
use App\Notifications\VerifyNewEmail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Notification;

test('the profile is saved', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('settings.profile.update'), [
            'name'      => 'Amara Okafor',
            'job_title' => 'Product designer',
            'phone'     => '+2348012345678',
            'timezone'  => 'Africa/Lagos',
        ])
        ->assertSessionHasNoErrors();

    expect($user->fresh())
        ->name->toBe('Amara Okafor')
        ->job_title->toBe('Product designer')
        ->phone->toBe('+2348012345678')
        ->timezone->toBe('Africa/Lagos');
});

test('a profile needs a name, a real phone number and a real time zone', function () {
    $this->actingAs(User::factory()->create())
        ->patch(route('settings.profile.update'), [
            'name'     => '',
            'phone'    => '123',
            'timezone' => 'Mars/Olympus',
        ])
        ->assertSessionHasErrors(['name', 'phone', 'timezone']);
});

test('a photo is saved, and the old one removed', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('settings.photo.store'), [
            'photo' => UploadedFile::fake()->image('me.png', 512, 512),
        ])
        ->assertSessionHasNoErrors();

    $first = $user->fresh()->avatar_path;
    Storage::disk('public')->assertExists($first);
    // Kept as a path, so it shows whatever address the app is opened at.
    expect($user->fresh()->avatar_url)->toBe('/storage/'.$first);

    $this->post(route('settings.photo.store'), [
        'photo' => UploadedFile::fake()->image('me.webp', 512, 512),
    ]);

    Storage::disk('public')->assertMissing($first);
    Storage::disk('public')->assertExists($user->fresh()->avatar_path);

    $this->delete(route('settings.photo.destroy'));

    expect($user->fresh()->avatar_path)->toBeNull();
});

test('a photo must be a picture at least 256 pixels across', function () {
    Storage::fake('public');

    $this->actingAs(User::factory()->create())
        ->post(route('settings.photo.store'), [
            'photo' => UploadedFile::fake()->image('me.png', 100, 100),
        ])
        ->assertSessionHasErrors('photo');
});

test('a new email is used only after its link is opened', function () {
    Notification::fake();
    $user = User::factory()->create(['email' => 'amara@halcyon.studio']);

    $this->actingAs($user)
        ->post(route('settings.email.store'), [
            'email'    => 'Amara@Okafor.dev',
            'password' => 'password',
        ])
        ->assertSessionHasNoErrors();

    expect($user->fresh())
        ->email->toBe('amara@halcyon.studio')
        ->pending_email->toBe('amara@okafor.dev');

    // The link goes to the new address, which proves it is theirs.
    Notification::assertSentOnDemand(VerifyNewEmail::class, fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'amara@okafor.dev');

    $link = URL::temporarySignedRoute('settings.email.verify', now()->addHour(), ['hash' => sha1('amara@okafor.dev')]);

    $this->get($link)->assertRedirect(route('settings.show', 'profile'));

    expect($user->fresh())
        ->email->toBe('amara@okafor.dev')
        ->pending_email->toBeNull();
});

test('changing email asks for the password', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('settings.email.store'), [
            'email'    => 'new@okafor.dev',
            'password' => 'wrong',
        ])
        ->assertSessionHasErrors('password');
});

test('an email someone else uses cannot be taken', function () {
    User::factory()->create(['email' => 'taken@okafor.dev']);

    $this->actingAs(User::factory()->create())
        ->post(route('settings.email.store'), [
            'email'    => 'taken@okafor.dev',
            'password' => 'password',
        ])
        ->assertSessionHasErrors('email');
});

test('a link for an address no longer wanted does nothing', function () {
    $user = User::factory()->create([
        'email'         => 'amara@halcyon.studio',
        'pending_email' => 'second@okafor.dev',
    ]);
    $link = URL::temporarySignedRoute('settings.email.verify', now()->addHour(), ['hash' => sha1('first@okafor.dev')]);

    $this->actingAs($user)->get($link)->assertSessionHas('error');

    expect($user->fresh()->email)->toBe('amara@halcyon.studio');
});

test('a change of email can be sent again or cancelled', function () {
    Notification::fake();
    $user = User::factory()->create(['pending_email' => 'new@okafor.dev']);

    $this->actingAs($user)->post(route('settings.email.resend'));
    Notification::assertSentOnDemand(VerifyNewEmail::class);

    $this->delete(route('settings.email.destroy'));
    expect($user->fresh()->pending_email)->toBeNull();
});
