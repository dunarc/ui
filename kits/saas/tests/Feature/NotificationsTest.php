<?php

use App\Models\User;
use Illuminate\Support\Str;

/**
 * Saves a notification for the user, as $user->notify() does with the database channel.
 *
 * @param  array<string, mixed>  $data
 */
function notifyUser(User $user, array $data, bool $read = false): string
{
    $id = (string) Str::uuid();

    $user->notifications()->create([
        'id'      => $id,
        'type'    => 'App\Notifications\Example',
        'data'    => $data,
        'read_at' => $read ? now() : null,
    ]);

    return $id;
}

test('pages get the latest notifications', function () {
    $user = User::factory()->create();
    notifyUser($user, ['title' => '**Zainab Musa** moved Brand refresh to review']);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->has('notifications', 1)
            ->where('notifications.0.data.title', '**Zainab Musa** moved Brand refresh to review'));
});

test('opening a notification marks it as read and opens its page', function () {
    $user = User::factory()->create();
    $id = notifyUser($user, [
        'title' => 'Hello',
        'url'   => '/overview?from=bell',
    ]);

    $this->actingAs($user)
        ->get(route('notifications.open', $id))
        ->assertRedirect('/overview?from=bell');

    expect($user->fresh()?->unreadNotifications()->count())->toBe(0);
});

test('people cannot open someone else\'s notification', function () {
    $id = notifyUser(User::factory()->create(), ['title' => 'Private']);

    $this->actingAs(User::factory()->create())
        ->get(route('notifications.open', $id))
        ->assertNotFound();
});

test('mark all as read', function () {
    $user = User::factory()->create();
    notifyUser($user, ['title' => 'One']);
    notifyUser($user, ['title' => 'Two']);

    $this->actingAs($user)->post(route('notifications.read'))->assertRedirect();

    expect($user->unreadNotifications()->count())->toBe(0);
});
