<?php

use Tests\TestCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');
// @kit billing

/**
 * Whoever pays for this person's work: their team with teams, otherwise the person.
 */
function payerOf(User $user)
{
    $payer = $user;
    // @kit teams
    $payer = $user->currentTeamOrFail();
    // @end

    return $payer;
}
// @end
// @kit admin

/**
 * An admin, signed in, who gave their password again a moment ago, as /admin asks.
 */
function signedInAdmin(): User
{
    $admin = User::factory()->admin()->create(['name' => 'Amara Okafor']);

    test()->actingAs($admin)->withSession(['auth.password_confirmed_at' => time()]);

    return $admin;
}
// @end
