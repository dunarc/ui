<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Enums\ActivityEvent;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);
});

/**
 * A line in a project's history, some minutes ago.
 *
 * @param  array<string, mixed>  $properties
 */
function line(Project $project, ?User $user, ActivityEvent $event, int $minutesAgo = 0, array $properties = []): Activity
{
    $activity = $project->activities()->create([
        'user_id'    => $user?->id,
        'event'      => $event,
        'properties' => $properties,
    ]);
    $activity->forceFill(['created_at' => now()->subMinutes($minutesAgo)])->save();

    return $activity;
}

/**
 * A comment by someone, with the people it mentions.
 *
 * @param  list<User>  $mentioned
 */
function remark(Project $project, User $user, string $body, array $mentioned = [], int $minutesAgo = 0): Activity
{
    $comment = $project->comments()->create([
        'user_id' => $user->id,
        'body'    => $body,
    ]);
    $comment->mentioned()
        ->attach(array_map(fn (User $person) => $person->id, $mentioned));
    $activity = line($project, $user, ActivityEvent::Commented, $minutesAgo);
    $activity->forceFill(['comment_id' => $comment->id])->save();

    return $activity;
}

test('the Activity page lists every project\'s lines, newest first, and none from other people\'s projects', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $brand = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);
    $lagos = Project::factory()->for($user, 'owner')->create(['name' => 'Lagos launch']);
    $archived = Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'        => 'Old site',
            'archived_at' => now(),
        ]);
    $theirs = Project::factory()->create(['name' => 'Someone else\'s']);

    line($brand, $user, ActivityEvent::Created, 60);
    line($lagos, $user, ActivityEvent::Created, 5);
    line($archived, $user, ActivityEvent::Created, 1);
    line($theirs, $theirs->owner, ActivityEvent::Created, 1);

    $this->actingAs($user)
        ->get(route('activity'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Activity')
            ->where('view', 'everything')
            ->has('items', 2)
            ->where('items.0.action', 'created **Lagos launch**')
            ->where('items.0.short', 'created the project')
            ->where('items.0.you', true)
            ->where('items.0.project.key', $lagos->key)
            ->where('items.1.action', 'created **Brand refresh**')
            ->where('meta', [
                'shown' => 20,
                'total' => 2,
            ])
            ->where('views', [
                'everything' => 2,
                'mentions'   => 0,
                'mine'       => 2,
            ])
            ->where('options.people', [[
                'value'  => $user->id,
                'label'  => 'Amara Okafor',
                'avatar' => null,
            ]])
            ->has('options.projects', 2));
});

test('a mention of the person reading stands out, and has its own view', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $tunde = User::factory()->create(['name' => 'Tunde Bakare']);
    $project = Project::factory()->for($user, 'owner')->create(['name' => 'Mobile app v2']);

    remark($project, $tunde, "@[Amara Okafor]({$user->id}) the beta build is up.", [$user], 8);
    remark($project, $user, "Note to @[Amara Okafor]({$user->id}).", [$user], 4);
    line($project, $user, ActivityEvent::MilestoneCompleted, 2, ['milestone' => 'Beta to 50 testers']);

    $this->actingAs($user)
        ->get(route('activity'))
        ->assertInertia(fn ($page) => $page
            ->where('views', [
                'everything' => 3,
                'mentions'   => 1,
                'mine'       => 2,
            ])
            ->where('items.2.action', 'mentioned you in **Mobile app v2**')
            ->where('items.2.short', 'mentioned you')
            ->where('items.2.badge', 'Mentions you')
            ->where('items.2.highlight', true)
            ->where('items.2.you', false)
            // Mentioning yourself is not a mention to look at.
            ->where('items.1.action', 'commented on **Mobile app v2**')
            ->where('items.1.highlight', false));

    $this->actingAs($user)
        ->get(route('activity', ['view' => 'mentions']))
        ->assertInertia(fn ($page) => $page
            ->where('view', 'mentions')
            ->has('items', 1)
            ->where('items.0.actor.name', 'Tunde Bakare'));

    $this->actingAs($user)
        ->get(route('activity', ['view' => 'mine']))
        ->assertInertia(fn ($page) => $page
            ->has('items', 2)
            ->where('items.0.action', 'finished **Beta to 50 testers** in **Mobile app v2**'));
});

test('filters narrow the lines by kind, time, project and person', function () {
    $user = User::factory()->create();
    $brand = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);
    $lagos = Project::factory()->for($user, 'owner')->create(['name' => 'Lagos launch']);

    remark($brand, $user, 'The green fails contrast.', [], 30);
    line($brand, $user, ActivityEvent::StatusChanged, 60 * 24 * 10, ['to' => 'at_risk']);
    line($lagos, $user, ActivityEvent::Created, 10);
    line($lagos, null, ActivityEvent::Updated, 5);

    $count = fn (array $query) => $this->actingAs($user)
        ->get(route('activity', $query))
        ->viewData('page')['props']['meta']['total'];

    expect($count(['type' => ['comments']]))->toBe(1)
        ->and($count(['type' => ['changes']]))->toBe(3)
        ->and($count(['type' => ['comments', 'changes']]))->toBe(4)
        ->and($count(['type' => ['nonsense']]))->toBe(4)
        ->and($count(['when' => '7']))->toBe(3)
        ->and($count(['when' => '3000']))->toBe(4)
        ->and($count(['project' => [$lagos->key]]))->toBe(2)
        ->and($count(['person' => [$user->id]]))->toBe(3)
        ->and($count([
            'project' => [$brand->key],
            'when'    => '7',
        ]))->toBe(1);
});

test('"Show older activity" adds twenty lines at a time', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    foreach (range(1, 25) as $minutes) {
        line($project, $user, ActivityEvent::Updated, $minutes);
    }

    $shown = fn (array $query) => $this->actingAs($user)
        ->get(route('activity', $query))
        ->viewData('page')['props'];

    expect($shown([])['meta'])->toBe([
        'shown' => 20,
        'total' => 25,
    ])
        ->and($shown([])['items'])->toHaveCount(20)
        ->and($shown(['shown' => 40])['items'])->toHaveCount(25)
        ->and($shown(['shown' => 7])['meta']['shown'])->toBe(20)
        ->and($shown(['shown' => 99999])['meta']['shown'])->toBe(500);
});

test('the side cards count this week and rank the busiest projects', function () {
    $user = User::factory()->create();
    $brand = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);
    $lagos = Project::factory()->for($user, 'owner')->create(['name' => 'Lagos launch']);

    remark($brand, $user, 'One', [], 10);
    remark($brand, $user, 'Two', [], 20);
    line($brand, $user, ActivityEvent::Completed, 30);
    line($lagos, $user, ActivityEvent::Created, 40);
    // Older than a week: in the list, not in the cards.
    line($lagos, $user, ActivityEvent::Updated, 60 * 24 * 8);

    $this->actingAs($user)
        ->get(route('activity'))
        ->assertInertia(fn ($page) => $page
            ->where('week', [
                'comments' => 2,
                'changes'  => 2,
                'files'    => 0,
                'done'     => 1,
            ])
            ->where('busiest.0.name', 'Brand refresh')
            ->where('busiest.0.count', 3)
            ->where('busiest.1.name', 'Lagos launch')
            ->where('busiest.1.count', 1));
});

test('a project\'s Activity tab has segments, an order, and who took part', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $project = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);

    line($project, $user, ActivityEvent::Created, 50);
    remark($project, $user, 'The green fails contrast.', [], 40);
    line($project, $user, ActivityEvent::MilestoneCompleted, 30, ['milestone' => 'Final logo files']);
    line($project, null, ActivityEvent::Updated, 20);

    $this->actingAs($user)
        ->get(route('projects.activity', $project))
        ->assertInertia(fn ($page) => $page
            ->where('tab', 'activity')
            ->where('history.type', 'all')
            ->where('history.sort', 'newest')
            ->where('history.counts', [
                'all'      => 4,
                'comments' => 1,
                'changes'  => 3,
                'files'    => 0,
            ])
            ->where('history.week.done', 1)
            ->where('history.people', [[
                'id'     => $user->id,
                'name'   => 'Amara Okafor',
                'avatar' => null,
                'count'  => 3,
                'you'    => true,
            ]])
            ->where('activity.meta', [
                'shown' => 20,
                'total' => 4,
            ])
            ->where('activity.items.0.action', 'changed the details of the project'));

    $this->actingAs($user)
        ->get(route('projects.activity', [$project, 'type' => 'comments']))
        ->assertInertia(fn ($page) => $page
            ->where('history.type', 'comments')
            ->has('activity.items', 1)
            ->where('activity.items.0.comment', 'The green fails contrast.'));

    $this->actingAs($user)
        ->get(route('projects.activity', [$project, 'sort' => 'oldest']))
        ->assertInertia(fn ($page) => $page
            ->where('history.sort', 'oldest')
            ->where('activity.items.0.action', 'created the project'));

    // The Overview tab does without them.
    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page
            ->where('history', null)
            ->where('activity.meta', null)
            ->has('activity.items', 4));
});

test('the Activity page needs an account', function () {
    $this->get(route('activity'))->assertRedirect(route('login'));
});
