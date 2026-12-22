<?php

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Comment;
use App\Models\Project;
use App\Models\AccessRequest;
use Illuminate\Support\Carbon;
use App\Enums\ProjectVisibility;
use App\Notifications\AccessAnswered;
use App\Notifications\AccessRequested;
use App\Notifications\CommentedOnProject;
use App\Notifications\MentionedInComment;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);

    $this->owner = User::factory()->create(['name' => 'Amara Okafor']);
    $this->team = Team::factory()->ownedBy($this->owner)->create(['name' => 'Halcyon']);
    $this->owner->switchTeam($this->team);
    $this->owner->forgetTeamRoles();
});

function teamProject(User $owner, array $fields = []): Project
{
    return Project::factory()
        ->for($owner, 'owner')
        ->create(['team_id' => $owner->current_team_id, ...$fields]);
}

test('projects are for everyone in the team, unless kept to their members', function () {
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $open = teamProject($this->owner, ['name' => 'Brand refresh']);
    $closed = teamProject($this->owner, [
        'name'       => 'Payroll move',
        'visibility' => ProjectVisibility::Members,
    ]);

    $this->actingAs($kofi)
        ->get(route('projects.index', ['view' => 'all']))
        ->assertInertia(fn ($page) => $page
            ->has('projects.data', 1)
            ->where('projects.data.0.name', 'Brand refresh'));

    $this->actingAs($kofi)->get(route('projects.show', $open))->assertOk();
    $this->actingAs($kofi)->get(route('projects.show', $closed))->assertForbidden();

    $closed->members()->attach($kofi);
    $this->actingAs($kofi)->get(route('projects.show', $closed))->assertOk();
});

test('owners and admins open every project of the team', function () {
    $zainab = User::factory()->inTeam($this->team, TeamRole::Admin)->create();
    $kofi = User::factory()->inTeam($this->team)->create();
    $closed = teamProject($kofi, ['visibility' => ProjectVisibility::Members]);

    $this->actingAs($zainab)->get(route('projects.show', $closed))->assertOk();
    $this->actingAs($this->owner)
        ->get(route('projects.index', ['view' => 'all']))
        ->assertInertia(fn ($page) => $page->has('projects.data', 1));
});

test('another team\'s projects are never listed or found', function () {
    $stranger = User::factory()->create();
    teamProject($stranger);

    $this->actingAs($this->owner)
        ->get(route('projects.index', ['view' => 'all']))
        ->assertInertia(fn ($page) => $page->has('projects.data', 0));
    expect(Project::query()->visibleTo($this->owner)->count())->toBe(0);
});

test('each team counts its project keys from one', function () {
    $first = teamProject($this->owner);
    $other = User::factory()->create();
    $theirs = teamProject($other);

    expect($first->key)->toBe('HAL-1')->and($theirs->key)->toBe('HAL-1');
});

test('a members-only project offers to ask for access, and the owner adds them from the bell', function () {
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $project = teamProject($this->owner, [
        'name'       => 'Payroll move',
        'visibility' => ProjectVisibility::Members,
    ]);

    $this->actingAs($kofi)
        ->get(route('projects.show', $project))
        ->assertForbidden()
        ->assertInertia(fn ($page) => $page
            ->component('errors/Forbidden')
            ->where('access.name', 'Payroll move')
            ->where('access.owner.name', 'Amara Okafor')
            ->where('access.asked', false));

    Notification::fake();
    $this->actingAs($kofi)
        ->post(route('projects.access', $project), ['note' => 'I run payroll now.'])
        ->assertRedirect();
    $this->actingAs($kofi)
        ->post(route('projects.access', $project), ['note' => 'Again'])
        ->assertRedirect();

    $request = AccessRequest::query()->sole();
    expect($request->note)->toBe('I run payroll now.');
    Notification::assertSentToTimes($this->owner, AccessRequested::class, 1);

    $this->actingAs($kofi)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page->where('access.asked', true)->where('access.note', 'I run payroll now.'));

    $this->actingAs($this->owner)
        ->post(route('projects.requests.update', [...$project->routeParameters(), 'access' => $request->id]))
        ->assertSessionHas('success', 'Kofi Mensah is on Payroll move.');

    expect($project->members()->whereKey($kofi->id)->exists())->toBeTrue()
        ->and(AccessRequest::query()->count())->toBe(0);
    Notification::assertSentTo($kofi, AccessAnswered::class);
});

test('a declined request is told and goes', function () {
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $project = teamProject($this->owner, ['visibility' => ProjectVisibility::Members]);
    $request = AccessRequest::query()->create([
        'project_id' => $project->id,
        'user_id'    => $kofi->id,
    ]);

    Notification::fake();
    $this->actingAs($kofi)
        ->delete(route('projects.requests.destroy', [...$project->routeParameters(), 'access' => $request->id]))
        ->assertForbidden();
    $this->actingAs($this->owner)
        ->delete(route('projects.requests.destroy', [...$project->routeParameters(), 'access' => $request->id]))
        ->assertSessionHas('success', 'Kofi Mensah was told.');

    expect(AccessRequest::query()->count())->toBe(0)->and($project->members()->count())->toBe(0);
    Notification::assertSentTo($kofi, AccessAnswered::class);
});

test('people who cannot answer requests do not see them', function () {
    $kofi = User::factory()->inTeam($this->team)->create();
    $project = teamProject($this->owner);
    AccessRequest::query()->create([
        'project_id' => $project->id,
        'user_id'    => User::factory()->inTeam($this->team)->create()->id,
    ]);

    $this->actingAs($this->owner)
        ->get(route('projects.members', $project))
        ->assertInertia(fn ($page) => $page
            ->where('tab', 'members')
            ->has('members.requests', 1));

    $this->actingAs($kofi)
        ->get(route('projects.members', $project))
        ->assertInertia(fn ($page) => $page
            ->where('members.canManage', false)
            ->has('members.requests', 0));
});

test('the owner and its members add and remove people in the team, and give it to someone else', function () {
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $zainab = User::factory()->inTeam($this->team)->create(['name' => 'Zainab Musa']);
    $stranger = User::factory()->create();
    $project = teamProject($this->owner, ['name' => 'Brand refresh']);

    $this->actingAs($this->owner)
        ->post(route('projects.members.store', $project), ['user_id' => $stranger->id])
        ->assertStatus(422);
    $this->actingAs($kofi)
        ->post(route('projects.members.store', $project), ['user_id' => $zainab->id])
        ->assertForbidden();

    $this->actingAs($this->owner)
        ->post(route('projects.members.store', $project), ['user_id' => $kofi->id])
        ->assertSessionHas('success', 'Kofi Mensah is on Brand refresh.');
    $this->actingAs($kofi)
        ->post(route('projects.members.store', $project), ['user_id' => $zainab->id])
        ->assertSessionHasNoErrors();
    $this->actingAs($kofi)
        ->delete(route('projects.members.destroy', [...$project->routeParameters(), 'member' => $zainab->id]))
        ->assertSessionHas('success', 'Zainab Musa came off Brand refresh.');

    $this->actingAs($kofi)
        ->patch(route('projects.owner', $project), ['user_id' => $kofi->id])
        ->assertForbidden();
    $this->actingAs($this->owner)
        ->patch(route('projects.owner', $project), ['user_id' => $kofi->id])
        ->assertSessionHas('success', 'Kofi Mensah owns Brand refresh now.');

    $project->refresh();
    expect($project->owner_id)->toBe($kofi->id)
        ->and($project->members->modelKeys())->toBe([$this->owner->id]);
});

test('the edit page saves the owner, the members and who can see it', function () {
    $kofi = User::factory()->inTeam($this->team)->create();
    $zainab = User::factory()->inTeam($this->team)->create();
    $project = teamProject($this->owner, ['name' => 'Brand refresh']);

    $this->actingAs($this->owner)
        ->put(route('projects.update', $project), [
            'name'       => 'Brand refresh',
            'status'     => 'on_track',
            'colour'     => $project->colour,
            'owner_id'   => $kofi->id,
            'members'    => [$zainab->id, User::factory()->create()->id],
            'visibility' => 'members',
        ])
        ->assertSessionHasNoErrors();

    $project->refresh();
    expect($project->owner_id)->toBe($kofi->id)
        ->and($project->visibility)->toBe(ProjectVisibility::Members)
        ->and($project->members->modelKeys())->toEqualCanonicalizing([$zainab->id, $this->owner->id]);
});

test('Mine lists the projects someone owns or is on', function () {
    $kofi = User::factory()->inTeam($this->team)->create();
    teamProject($this->owner, ['name' => 'Brand refresh']);
    teamProject($kofi, ['name' => 'Data export']);
    teamProject($this->owner, ['name' => 'Help centre'])->members()->attach($kofi);

    $this->actingAs($kofi)
        ->get(route('projects.index', ['view' => 'mine']))
        ->assertInertia(fn ($page) => $page
            ->has('projects.data', 2)
            ->where('projects.data', fn ($rows) => collect($rows)->pluck('name')->sort()->values()->all() === ['Data export', 'Help centre']));
});

test('a project moves to another team of theirs with a new key, and the old key finds it', function () {
    $other = Team::factory()->ownedBy($this->owner)->create(['name' => 'Acme']);
    teamProject($this->owner, ['team_id' => $other->id]);
    $kofi = User::factory()->inTeam($this->team)->create();
    $project = teamProject($this->owner, ['name' => 'Brand refresh']);
    $project->members()->attach($kofi);

    $this->actingAs($kofi)
        ->post(route('projects.move', $project), ['team' => $other->slug])
        ->assertForbidden();

    $this->actingAs($this->owner)
        ->post(route('projects.move', $project), ['team' => $other->slug])
        ->assertRedirect("/{$other->slug}/projects/HAL-2")
        ->assertSessionHas('success', 'HAL-1 moved to Acme and is HAL-2 now.');

    $project->refresh();
    $latest = $project->activities()->latest('id')->first();

    expect($project->team_id)->toBe($other->id)
        ->and($project->members()->count())->toBe(0)
        ->and($latest->sentence())->toContain('from **Halcyon** to **Acme**');

    $this->owner->switchTeam($this->team);
    $this->actingAs($this->owner)
        ->get("/{$this->team->slug}/projects/HAL-1")
        ->assertRedirect("/{$other->slug}/projects/HAL-2")
        ->assertSessionHas('info', 'HAL-1 moved to Acme and is HAL-2 now.');
});

test('only people who can see the project are offered as mentions, and its members hear about comments', function () {
    Notification::fake();
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $zainab = User::factory()->inTeam($this->team)->create(['name' => 'Zainab Musa']);
    $tunde = User::factory()->inTeam($this->team)->create(['name' => 'Tunde Bakare']);
    $project = teamProject($this->owner, [
        'name'       => 'Payroll move',
        'visibility' => ProjectVisibility::Members,
    ]);
    $project->members()->attach([$kofi->id, $zainab->id]);

    $this->actingAs($kofi)
        ->get(route('projects.activity', $project))
        ->assertInertia(fn ($page) => $page
            ->where('mentionable', fn ($people) => collect($people)->pluck('name')->all() === ['Amara Okafor', 'Kofi Mensah', 'Zainab Musa']));

    $this->actingAs($kofi)->post(route('projects.comments.store', $project), [
        'body' => "@[Zainab Musa]({$zainab->id}) and @[Tunde Bakare]({$tunde->id}), please check.",
    ]);

    expect(Comment::query()->sole()->mentioned->modelKeys())->toBe([$zainab->id]);
    Notification::assertSentTo($zainab, MentionedInComment::class);
    Notification::assertSentTo($this->owner, CommentedOnProject::class);
    Notification::assertNotSentTo($zainab, CommentedOnProject::class);
    Notification::assertNothingSentTo($tunde);
    Notification::assertNothingSentTo($kofi);
});

test('the overview counts the team\'s members, and the Activity page offers them as people', function () {
    User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    teamProject($this->owner);

    $this->actingAs($this->owner)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('figures.3.key', 'members')
            ->where('figures.3.value', 2)
            ->where('figures.3.delta', '+2')
            ->where('figures.3.note', 'in December'));

    $this->actingAs($this->owner)
        ->get(route('activity'))
        ->assertInertia(fn ($page) => $page->has('options.people', 2));
});

test('someone asking to join shows in Waiting on you for the people who can add them', function () {
    $kofi = User::factory()->inTeam($this->team)->create(['name' => 'Kofi Mensah']);
    $project = teamProject($this->owner, [
        'name'       => 'Payroll move',
        'visibility' => ProjectVisibility::Members,
    ]);
    AccessRequest::query()->create([
        'project_id' => $project->id,
        'user_id'    => $kofi->id,
    ]);

    $this->actingAs($this->owner)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('waiting.0.kind', 'request')
            ->where('waiting.0.title', 'Kofi Mensah asked to join Payroll move'));

    $this->actingAs($kofi)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('waiting', []));
});
