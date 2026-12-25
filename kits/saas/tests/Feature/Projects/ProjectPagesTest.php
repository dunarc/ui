<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Milestone;
use App\Models\ProjectView;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use App\Support\ProjectList;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);
});

function project(User $user, array $fields = []): Project
{
    return Project::factory()->for($user, 'owner')->create($fields);
}

test('an account with no projects gets the empty page', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('projects.index'))
        ->assertInertia(fn ($page) => $page
            ->component('projects/Index')
            ->where('empty', true)
            ->where('projects.data', []));
});

test('the list shows only the account\'s own projects, due soonest first', function () {
    $user = User::factory()->create();
    project($user, [
        'name'   => 'Lagos launch',
        'due_on' => '2026-12-22',
    ]);
    project($user, [
        'name'   => 'Brand refresh',
        'due_on' => '2026-12-19',
    ]);
    project($user, [
        'name'   => 'Help centre',
        'due_on' => null,
    ]);
    Project::factory()->create(['name' => 'Someone else\'s']);

    $this->actingAs($user)
        ->get(route('projects.index'))
        ->assertInertia(fn ($page) => $page
            ->where('empty', false)
            ->where('projects.meta.total', 3)
            ->where('projects.data.0.name', 'Brand refresh')
            ->where('projects.data.0.key', 'HAL-2')
            ->where('projects.data.0.dueNote', 'in 2 days')
            ->where('projects.data.2.name', 'Help centre')
            ->where('views.0', [
                'value' => 'all',
                'label' => 'All projects',
                'count' => 3,
                'saved' => false,
                'id'    => null,
            ])
            ->where('board', null));
});

test('the views, search and filters narrow the list', function () {
    $user = User::factory()->create();
    project($user, [
        'name'   => 'Brand refresh',
        'area'   => 'Design',
        'status' => ProjectStatus::AtRisk,
        'due_on' => '2026-12-19',
    ]);
    project($user, [
        'name'   => 'Mobile app v2',
        'area'   => 'Product',
        'status' => ProjectStatus::OnTrack,
        'due_on' => '2027-01-30',
    ]);
    project($user, [
        'name'        => 'Pitch deck',
        'area'        => 'Design',
        'archived_at' => now(),
    ]);

    $names = function (array $query) use ($user): array {
        $page = $this->actingAs($user)->get(route('projects.index', $query))->viewData('page');

        return collect($page['props']['projects']['data'])->pluck('name')->all();
    };

    expect($names([]))->toBe(['Brand refresh', 'Mobile app v2'])
        ->and($names(['view' => 'at-risk']))->toBe(['Brand refresh'])
        ->and($names(['view' => 'due-this-week']))->toBe(['Brand refresh'])
        ->and($names(['view' => 'archived']))->toBe(['Pitch deck'])
        ->and($names(['search' => 'mobile']))->toBe(['Mobile app v2'])
        ->and($names(['search' => 'HAL-1']))->toBe(['Brand refresh'])
        ->and($names(['area' => ['Design']]))->toBe(['Brand refresh'])
        ->and($names(['status' => ['on_track']]))->toBe(['Mobile app v2'])
        ->and($names([
            'due_preset' => 'custom',
            'due_from'   => '2027-01-01',
            'due_to'     => '2027-01-31',
        ]))->toBe(['Mobile app v2'])
        ->and($names([
            'sort'      => 'name',
            'direction' => 'desc',
        ]))->toBe(['Mobile app v2', 'Brand refresh']);
});

test('the board gets every matching project instead of a page', function () {
    $user = User::factory()->create();
    project($user, ['status' => ProjectStatus::Planned]);
    project($user, ['status' => ProjectStatus::Done]);

    $this->actingAs($user)
        ->get(route('projects.index', ['mode' => 'board']))
        ->assertInertia(fn ($page) => $page
            ->where('projects', null)
            ->has('board', 2)
            ->where('query.mode', 'board'));
});

test('a saved view keeps the search and filters, and only its owner sees it', function () {
    $user = User::factory()->create();
    project($user, [
        'name' => 'Brand refresh',
        'area' => 'Design',
    ]);
    project($user, [
        'name' => 'Mobile app v2',
        'area' => 'Product',
    ]);

    $this->actingAs($user)
        ->post(route('project-views.store'), [
            'name' => 'Design work',
            'area' => ['Design'],
            'sort' => 'name',
        ])
        ->assertRedirect(route('projects.index', ['view' => ProjectView::sole()->id]));

    $view = ProjectView::sole();

    expect($view->query)->toBe([
        'area'      => ['Design'],
        'sort'      => 'name',
        'direction' => 'asc',
    ]);

    // Saved views follow the ones every account has.
    $this->get(route('projects.index', ['view' => $view->id]))->assertInertia(fn ($page) => $page
        ->where('projects.meta.total', 1)
        ->where('views.'.count(ProjectList::VIEWS), [
            'value' => (string) $view->id,
            'label' => 'Design work',
            'count' => 1,
            'saved' => true,
            'id'    => $view->id,
        ])
        ->where('saveable', false));

    $this->actingAs(User::factory()->create())
        ->delete(route('project-views.destroy', $view))
        ->assertNotFound();
    $this->actingAs($user)->delete(route('project-views.destroy', $view))->assertRedirect();

    expect(ProjectView::count())->toBe(0);
});

test('the New project dialog gets the next key and the areas in use', function () {
    $user = User::factory()->create();
    project($user, ['area' => 'Design']);

    $this->actingAs($user)
        ->getJson(route('projects.next'))
        ->assertOk()
        ->assertJson([
            'key'   => 'HAL-2',
            'areas' => ['Design'],
        ])
        ->assertJsonCount(4, 'statuses');
});

test('a project is created with its history, and opens on its own page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('projects.store'), [
            'name'   => '  Website relaunch ',
            'status' => 'planned',
            'area'   => 'Design',
            'due_on' => '2026-12-31',
        ])
        ->assertRedirect(route('projects.show', 'HAL-1'))
        ->assertSessionHas('success', 'Website relaunch was created.');

    $project = Project::sole();

    expect($project->name)->toBe('Website relaunch')
        ->and($project->status)->toBe(ProjectStatus::Planned)
        ->and($project->activities()->sole()->event)->toBe(ActivityEvent::Created);
});

test('"Create another" stays where it was', function () {
    $this->actingAs(User::factory()->create())
        ->from(route('projects.index'))
        ->post(route('projects.store'), [
            'name'    => 'Website relaunch',
            'status'  => 'planned',
            'another' => true,
        ])
        ->assertRedirect(route('projects.index'));
});

test('a project needs a name, and a due date after its start', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('projects.store'), [
            'name'      => ' ',
            'status'    => 'planned',
            'starts_on' => '2027-01-05',
            'due_on'    => '2026-12-19',
        ])
        ->assertSessionHasErrors([
            'name'   => 'Give the project a name.',
            'due_on' => 'The due date must be after the start date.',
        ]);
});

test('a project\'s page has its summary, milestones and latest activity', function () {
    $user = User::factory()->create(['name' => 'Zainab Musa']);
    $project = project($user, [
        'name'        => 'Brand refresh',
        'description' => "New logo.\n\n- One <b>logo</b>",
        'starts_on'   => '2026-11-03',
        'due_on'      => '2026-12-19',
    ]);
    Milestone::factory()->for($project)->count(2)->create(['completed_at' => now()]);
    Milestone::factory()->for($project)->create();
    $project->record(ActivityEvent::Created, $user);

    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page
            ->component('projects/Show')
            ->where('tab', 'overview')
            ->where('project.key', 'HAL-1')
            ->where('project.started', 'Started Nov 3 by Zainab Musa')
            ->where('project.dueLong', 'Saturday, in 2 days')
            ->where('project.milestones', [
                'done'  => 2,
                'total' => 3,
            ])
            ->where('project.descriptionHtml', "<p>New logo.</p>\n<ul>\n<li>One logo</li>\n</ul>\n")
            ->has('milestones', 3)
            ->where('activity.total', 1)
            ->where('lastUpdate.who', 'Zainab'));
});

test('projects are found by key, and only by their owner', function () {
    $user = User::factory()->create();
    $project = project($user);

    $this->actingAs($user)->get(route('projects.show', 'HAL-1'))->assertOk();
    $this->actingAs($user)->get(route('projects.show', '1'))->assertOk();
    $this->actingAs($user)->get(route('projects.show', 'HAL-9'))->assertNotFound();
    $this->actingAs(User::factory()->create())
        ->get(route('projects.show', $project))
        ->assertNotFound();
});

test('saving the edit page writes what changed into the history', function () {
    $user = User::factory()->create();
    $project = project($user, [
        'name'   => 'Brand refresh',
        'status' => ProjectStatus::OnTrack,
    ]);

    $this->actingAs($user)
        ->get(route('projects.edit', $project))
        ->assertInertia(fn ($page) => $page
            ->component('projects/Edit')
            ->where('statuses.0.note', 'Not started yet')
            ->where('project.fileCount', 0)
            ->where('descriptionMax', 2000));

    $this->from(route('projects.edit', $project))
        ->put(route('projects.update', $project), [
            'name'   => 'Brand refresh 2027',
            'status' => 'at_risk',
            'area'   => 'Design',
        ])
        ->assertRedirect(route('projects.edit', $project));

    $events = $project->activities()->pluck('event')->all();

    expect($project->fresh()->name)->toBe('Brand refresh 2027')
        ->and($project->fresh()->status)->toBe(ProjectStatus::AtRisk)
        ->and($events)->toContain(ActivityEvent::Updated, ActivityEvent::StatusChanged);
});

test('deleting a project offers Undo, and its page offers Restore for 30 days', function () {
    $user = User::factory()->create(['name' => 'Tunde Bakare']);
    $project = project($user, ['name' => 'Pitch deck']);

    $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertRedirect(route('projects.index'))
        ->assertSessionHas('undo', [
            'message' => 'Pitch deck was deleted',
            'url'     => route('projects.restore', $project),
            'method'  => 'post',
        ]);

    expect($project->fresh()->deleted_by)->toBe($user->id);

    Carbon::setTestNow('2026-12-19 10:00:00');

    $this->get(route('projects.show', $project))
        ->assertNotFound()
        ->assertInertia(fn ($page) => $page
            ->component('projects/Gone')
            ->where('project.deletedBy', 'Tunde Bakare')
            ->where('project.daysLeft', 29));

    $this->post(route('projects.restore', $project))->assertRedirect();

    expect($project->fresh()->trashed())->toBeFalse();
});

test('deleted projects go for good after 30 days', function () {
    $user = User::factory()->create();
    $old = project($user);
    $recent = project($user);
    $old->delete();
    $recent->delete();
    $old->forceFill(['deleted_at' => now()->subDays(31)])->saveQuietly();

    $this->artisan('model:prune', ['--model' => [Project::class]]);

    expect(Project::withTrashed()->pluck('id')->all())->toBe([$recent->id]);
});

test('archiving hides a project from the list, with Undo', function () {
    $user = User::factory()->create();
    $project = project($user, ['name' => 'Pitch deck']);

    $this->actingAs($user)
        ->post(route('projects.archive', $project))
        ->assertSessionHas('undo.url', route('projects.unarchive', $project));

    $this->get(route('projects.index'))
        ->assertInertia(fn ($page) => $page->where('projects.meta.total', 0));

    $this->delete(route('projects.unarchive', $project));

    expect($project->fresh()->archived_at)->toBeNull();
});

test('the status, pins and duplicates', function () {
    $user = User::factory()->create();
    $project = project($user, ['name' => 'Brand refresh']);
    Milestone::factory()->for($project)->count(2)->create();

    $this->actingAs($user)->patch(route('projects.status', $project), ['status' => 'done']);

    expect($project->fresh()->status)->toBe(ProjectStatus::Done)
        ->and($project->fresh()->completed_at)->not->toBeNull();

    $this->post(route('projects.pin', $project));
    $this->get(route('projects.index'))->assertInertia(fn ($page) => $page
        ->where('menu.projects', 1)
        ->where('menu.pinned', [[
            'key'    => 'HAL-1',
            'name'   => 'Brand refresh',
            'colour' => $project->colour,
        ]]));

    $this->delete(route('projects.unpin', $project));
    expect($user->pinnedProjects()->count())->toBe(0);

    $this->post(route('projects.duplicate', $project))
        ->assertRedirect(route('projects.show', 'HAL-2'));

    $copy = Project::query()->where('number', 2)->sole();

    expect($copy->name)->toBe('Brand refresh (copy)')
        ->and($copy->status)->toBe(ProjectStatus::Planned)
        ->and($copy->milestones()->count())->toBe(2);
});

test('milestones are added, ticked off and removed', function () {
    $user = User::factory()->create();
    $project = project($user);

    $this->actingAs($user)
        ->post(route('projects.milestones.store', $project), ['title' => 'Logo sign-off']);

    $milestone = $project->milestones()->sole();

    $this->patch(route('projects.milestones.update', [$project, $milestone]), ['done' => true]);
    expect($milestone->fresh()->completed_at)->not->toBeNull();

    $this->delete(route('projects.milestones.destroy', [$project, $milestone]));
    expect($project->milestones()->count())->toBe(0);
});

test('a milestone of another project is not found through this one', function () {
    $user = User::factory()->create();
    $project = project($user);
    $other = Milestone::factory()->for(project($user))->create();

    $this->actingAs($user)
        ->delete(route('projects.milestones.destroy', [$project, $other]))
        ->assertNotFound();
});

test('many projects change at once from the selection bar, and deleting them can be undone', function () {
    $user = User::factory()->create();
    $projects = Project::factory()->for($user, 'owner')->count(3)->create();
    $someoneElse = Project::factory()->create();
    $ids = [...$projects->modelKeys(), $someoneElse->id];

    $this->actingAs($user)
        ->post(route('projects.bulk'), [
            'ids'    => $ids,
            'action' => 'status',
            'status' => 'at_risk',
        ])
        ->assertSessionHas('success', '3 projects changed.');

    expect(Project::query()->where('status', ProjectStatus::AtRisk)->count())->toBe(3);

    $this->post(route('projects.bulk'), [
        'ids'    => $ids,
        'action' => 'delete',
    ])->assertSessionHas('undo.message', '3 projects deleted');

    expect(Project::count())->toBe(1);

    $this->post(route('projects.bulk.restore'), ['ids' => $ids]);

    expect(Project::count())->toBe(4);
});

test('the export is a CSV of the project and its milestones', function () {
    $user = User::factory()->create();
    $project = project($user, ['name' => 'Brand refresh']);
    Milestone::factory()->for($project)->create(['title' => 'Logo sign-off']);

    $response = $this->actingAs($user)->get(route('projects.export', $project));

    $response->assertOk()->assertDownload('hal-1-brand-refresh.csv');

    expect($response->streamedContent())->toContain('Brand refresh', 'Logo sign-off');
});
