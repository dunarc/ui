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
