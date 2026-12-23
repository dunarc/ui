<?php

use App\Models\Team;
use App\Models\User;
use App\Billing\Plans;
use App\Enums\TeamRole;
use App\Models\Project;
use App\Enums\ActivityEvent;
use Illuminate\Http\UploadedFile;
use App\Actions\Demo\LoadDemoData;
use App\Actions\Demo\RemoveDemoData;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    // TestCase gives everyone Business, so other tests never meet a limit. These tests are about the limits.
    config(['billing.free_plan' => 'starter']);
});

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

test('everyone is on the free plan until they pay', function () {
    $user = User::factory()->create();

    expect(payerOf($user)->plan()->key)->toBe('starter');

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('plan.name', 'Starter')
            ->where('plan.allows', []));
});

test('a subscription gives its plan, period and seats', function () {
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 4);
    $payer->refresh();

    expect($payer->plan()->key)->toBe('pro')
        ->and($payer->billingPeriod())->toBe('yearly')
        ->and($payer->seats())->toBe(4)
        ->and($payer->onDemoSubscription())->toBeTrue();
});

test('new payers try the trial plan while trial days are set', function () {
    config(['billing.trial_days' => 14]);
    $user = User::factory()->create();
    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('pro');

    $this->travel(15)->days();

    expect($payer->plan()->key)->toBe('starter');
});

test('there is no trial while trial days are 0', function () {
    $user = User::factory()->create();

    expect(payerOf($user)->refresh()->trial_ends_at)->toBeNull();
});

test('projects stop at what the plan has room for', function () {
    $user = User::factory()->create();
    Project::factory()->count(5)->create(['owner_id' => $user->id]);

    $this->actingAs($user)
        ->post(route('projects.store'), [
            'name'   => 'One too many',
            'status' => 'planned',
        ])
        ->assertSessionHas('error', 'Starter has room for 5 projects. Move to a bigger plan to add more.');

    expect(Project::query()->count())->toBe(5);

    payerOf($user)->startDemoSubscription(Plans::find('pro'), 'monthly', 1);

    $this->actingAs($user)
        ->post(route('projects.store'), [
            'name'   => 'Room now',
            'status' => 'planned',
        ])
        ->assertSessionHasNoErrors();

    expect(Project::query()->count())->toBe(6);
});

test('milestones and CSV import need a plan that includes them', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create(['owner_id' => $user->id]);

    $this->actingAs($user)
        ->post(route('projects.milestones.store', $project), ['title' => 'Sign-off'])
        ->assertSessionHas('error', 'Starter does not include milestones. Move to a bigger plan to use it.');
    $this->actingAs($user)
        ->get(route('projects.import'))
        ->assertSessionHas('error', 'Starter does not include CSV import. Move to a bigger plan to use it.');

    expect($project->milestones()->count())->toBe(0);
});

test('files stay within the plan storage', function () {
    config(['billing.plans.starter.limits.storage_gb' => 0]);
    $user = User::factory()->create();
    $project = Project::factory()->create(['owner_id' => $user->id]);

    $this->actingAs($user)
        ->postJson(route('projects.files.store', $project), ['file' => UploadedFile::fake()
            ->create('brief.pdf', 20)])
        ->assertUnprocessable()
        ->assertJson(['message' => 'This would go over the 0 GB of storage on Starter. Delete some files, or move to a bigger plan.']);
});

test('activity goes back as far as the plan keeps it', function () {
    $user = User::factory()->create();
    $project = Project::factory()->create(['owner_id' => $user->id]);
    $project->activities()
        ->create([
            'user_id' => $user->id,
            'event'   => ActivityEvent::Created,
        ])
        ->forceFill(['created_at' => now()->subDays(10)])
        ->save();

    $this->actingAs($user)
        ->get(route('activity'))
        ->assertInertia(fn ($page) => $page->has('items', 0));

    payerOf($user)->startDemoSubscription(Plans::find('pro'), 'monthly', 1);

    $this->actingAs($user)
        ->get(route('activity'))
        ->assertInertia(fn ($page) => $page->has('items', 1));
});

test('the demo account is on Pro until the demo goes', function () {
    $user = User::factory()->create();
    iterator_to_array(app(LoadDemoData::class)->handle($user));

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');

    app(RemoveDemoData::class)->handle($user);

    expect(payerOf($user->refresh())->refresh()->plan()->key)->toBe('starter');
});
// @kit teams

test('invites stop when the seats are full', function () {
    Notification::fake();
    $owner = User::factory()->create();
    $team = $owner->currentTeamOrFail();
    $team->startDemoSubscription(Plans::find('pro'), 'yearly', 3);
    User::factory()->inTeam($team)->create();

    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['kofi@mensah.co', 'ifeoma@mensah.co'],
            'role'   => 'member',
        ])
        ->assertSessionHas('error', 'There is one seat left on Pro. Add seats to invite more people.');
    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['kofi@mensah.co'],
            'role'   => 'member',
        ])
        ->assertSessionHas('success');

    $this->actingAs($owner)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('team.current.plan', 'Pro')
            ->where('team.current.seats', [
                'taken'   => 3,
                'limit'   => 3,
                'left'    => 0,
                'perSeat' => true,
            ]));
});

test('a flat plan counts members against its limit', function () {
    Notification::fake();
    $owner = User::factory()->create();
    $team = $owner->currentTeamOrFail();
    User::factory()->count(2)->inTeam($team)->create();

    $this->actingAs($owner)
        ->post(route('settings.invitations.store'), [
            'emails' => ['kofi@mensah.co'],
            'role'   => 'member',
        ])
        ->assertSessionHas('error', 'Starter has room for 3 members. Move to a bigger plan to invite more people.');
});

test('admins need a plan that has them', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeamOrFail();
    $member = User::factory()->inTeam($team)->create();

    $this->actingAs($owner)
        ->patch(route('settings.members.update', $member), ['role' => 'admin'])
        ->assertSessionHas('error', 'Starter has owners and members only. Move to a bigger plan to make admins.');

    expect($team->roleOf($member))->toBe(TeamRole::Member);
});
// @end
