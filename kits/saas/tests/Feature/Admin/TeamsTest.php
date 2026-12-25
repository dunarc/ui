<?php

use App\Models\Team;
use App\Models\User;
use App\Billing\Plans;

/**
 * A team with its owner.
 */
function teamNamed(string $name, User $owner): Team
{
    return Team::factory()->ownedBy($owner)->create(['name' => $name]);
}

test('every team is listed with its owner, and found by either name', function () {
    signedInAdmin();
    $owner = User::factory()->create(['name' => 'Chidi Nwosu']);
    teamNamed('Lagos Ride Co', $owner);
    teamNamed('Brightlane', User::factory()->create(['name' => 'Ngozi Eze']));

    $this->get(route('admin.teams.index'))
        ->assertInertia(fn ($page) => $page
            ->component('admin/Teams')
            ->where('counts.all', Team::query()->count())
            ->where('panel', null));

    $this->get(route('admin.teams.index', ['search' => 'lagos']))
        ->assertInertia(fn ($page) => $page
            ->has('teams.data', 1)
            ->where('teams.data.0.owner.name', 'Chidi Nwosu'));

    $this->get(route('admin.teams.index', ['search' => 'Ngozi']))
        ->assertInertia(fn ($page) => $page->has('teams.data'));
});

test('a team opens in the panel from its address', function () {
    signedInAdmin();
    $team = teamNamed('Lagos Ride Co', User::factory()->create());

    $this->get(route('admin.teams.index', ['team' => $team->id]))
        ->assertInertia(fn ($page) => $page
            ->where('panel.name', 'Lagos Ride Co')
            ->where('panel.members', 1));

    $this->get(route('admin.teams.index', ['team' => '0']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('panel', null));
});

test('the search over the admin finds teams', function () {
    signedInAdmin();
    teamNamed('Lagos Ride Co', User::factory()->create());

    $this->getJson(route('admin.search', ['q' => 'Lagos']))
        ->assertOk()
        ->assertSee('Lagos Ride Co');
});

test('only admins see the teams', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('admin.teams.index'))
        ->assertNotFound();
});
// @kit billing

test('the tabs hold the teams that pay, are on a trial or are past due', function () {
    config(['billing.free_plan' => 'starter']);
    signedInAdmin();
    $paying = teamNamed('Kente Works', User::factory()->create());
    $paying->startDemoSubscription(Plans::find('pro'), 'monthly', 4);
    $due = teamNamed('Brightlane', User::factory()->create());
    $due->startDemoSubscription(Plans::find('pro'), 'monthly', 4);
    $due->recordInvoice([
        'description' => 'Pro monthly',
        'amount'      => 11600,
        'status'      => 'failed',
    ]);
    teamNamed('Sani Studio', User::factory()->create())->forceFill(['trial_ends_at' => now()->addDays(3)])->save();

    $this->get(route('admin.teams.index', ['show' => 'due']))
        ->assertInertia(fn ($page) => $page
            ->where('counts.paying', 2)
            ->where('counts.trial', 1)
            ->where('counts.due', 1)
            ->has('teams.data', 1)
            ->where('teams.data.0.name', 'Brightlane')
            ->where('teams.data.0.status.key', 'due'));

    $this->get(route('admin.teams.index', ['team' => $due->id]))
        ->assertInertia(fn ($page) => $page
            ->where('panel.billing.can', ['retry', 'more-time', 'cancel']));
});
// @end
