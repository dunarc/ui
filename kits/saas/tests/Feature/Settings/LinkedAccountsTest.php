<?php

use App\Models\User;
use App\Models\SocialAccount;

test('a linked account can be unlinked when there is a password', function () {
    $account = SocialAccount::factory()->create();

    $this->actingAs($account->user)
        ->delete(route('settings.linked-accounts.destroy', $account))
        ->assertSessionHasNoErrors();

    expect(SocialAccount::query()->find($account->id))->toBeNull();
});

test('the only way to sign in cannot be unlinked', function () {
    $user = User::factory()->withoutPassword()->create();
    $account = SocialAccount::factory()->for($user)->create();

    $this->actingAs($user)->delete(route('settings.linked-accounts.destroy', $account));

    expect(SocialAccount::query()->find($account->id))->not->toBeNull();
});

test('one of two linked accounts can be unlinked without a password', function () {
    $user = User::factory()->withoutPassword()->create();
    $google = SocialAccount::factory()->for($user)->create();
    SocialAccount::factory()->for($user)->github()->create();

    $this->actingAs($user)->delete(route('settings.linked-accounts.destroy', $google));

    expect(SocialAccount::query()->find($google->id))->toBeNull();
});

test('someone else\'s linked account is not found', function () {
    $account = SocialAccount::factory()->create();

    $this->actingAs(User::factory()->create())
        ->delete(route('settings.linked-accounts.destroy', $account))
        ->assertNotFound();
});
