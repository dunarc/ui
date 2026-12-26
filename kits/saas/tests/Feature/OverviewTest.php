<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Models\Milestone;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use Illuminate\Support\Carbon;

beforeEach(fn () => Carbon::setTestNow('2026-12-17 14:30:00'));

test('a new account gets its set-up steps and empty figures', function () {
    $user = User::factory()->create([
        'name'       => 'Tobi Adeyemi',
        'timezone'   => 'Africa/Lagos',
        'created_at' => '2026-12-17 09:00:00',
    ]);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->component('Overview')
            ->where('date', 'Thursday 17 December')
            ->where('greeting', 'Good afternoon, Tobi')
            ->where('hasProjects', false)
            ->where('setup.0.note', 'Done on 17 December.')
            ->where('setup', fn ($steps) => $steps->pluck('done', 'key')->only(['account', 'project', 'photo'])->all() === [
                'account' => true,
                'project' => false,
                'photo'   => false,
            ])
            ->where('figures.0.value', null)
            ->where('throughput', null)
            ->where('waiting', []));
});

test('the date and greeting follow the person\'s own time zone', function () {
    // 14:30 in London is 23:30 in Tokyo, still the 17th, and 06:30 in Los Angeles.
    $tokyo = User::factory()->create([
        'name'     => 'Kenji Sato',
        'timezone' => 'Asia/Tokyo',
    ]);
    $angeles = User::factory()->create([
        'name'     => 'Maya Cruz',
        'timezone' => 'America/Los_Angeles',
    ]);

    $this->actingAs($tokyo)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('greeting', 'Good evening, Kenji'));
    $this->actingAs($angeles)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('greeting', 'Good morning, Maya'));
});

test('the figures count the account\'s own projects', function () {
    $user = User::factory()->create();
    $someoneElse = Project::factory()->create();

    // Thursday the 17th: one overdue, one due on Saturday and at risk, one finished on time, one finished late.
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'status' => ProjectStatus::OnTrack,
            'due_on' => '2026-12-15',
        ]);
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'status' => ProjectStatus::AtRisk,
            'due_on' => '2026-12-19',
        ]);
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'status'       => ProjectStatus::Done,
            'due_on'       => '2026-12-10',
            'completed_at' => '2026-12-09 12:00:00',
        ]);
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'status'       => ProjectStatus::Done,
            'due_on'       => '2026-12-01',
            'completed_at' => '2026-12-04 12:00:00',
        ]);

    // The last tile is On time, or Members with teams.
    $last = [
        'key'   => 'onTime',
        'value' => 50,
        'delta' => '1 late',
    ];
    // @kit teams
    $last = [
        'key'   => 'members',
        'value' => 1,
        'delta' => '+1',
    ];
    // @end

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('hasProjects', true)
            ->where('setup', null)
            ->where('counts', [
                'overdue'     => 1,
                'dueThisWeek' => 1,
            ])
            ->where('figures.0.value', 2)
            ->where('figures.1.value', 1)
            ->where('figures.1.delta', '1 at risk')
            ->where('figures.2.value', 2)
            ->where('figures.3.key', $last['key'])
            ->where('figures.3.value', $last['value'])
            ->where('figures.3.delta', $last['delta'])
            ->has('figures.0.bars', 12)
            ->where('throughput.onTime', 50)
            ->has('throughput.days.points', 14)
            ->has('throughput.weeks.points', 12)
            ->where('throughput.weeks.points.11.label', 'This week')
            ->has('throughput.months.points', 12)
            ->has('recent.rows', 4));

    expect($someoneElse->fresh())->not->toBeNull();
});

test('Waiting on you puts the late projects first', function () {
    $user = User::factory()->create();
    $soon = Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => 'Payroll move',
            'due_on' => '2026-12-18',
        ]);
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => 'Lagos launch',
            'due_on' => '2026-12-16',
        ]);
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => 'Far away',
            'due_on' => '2027-02-01',
        ]);
    Milestone::factory()->for($soon)->count(2)->create();
    Milestone::factory()->for($soon)->done()->create();

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->has('waiting', 2)
            ->where('waiting.0.title', 'Lagos launch is a day late')
            ->where('waiting.0.badge', 'overdue')
            ->where('waiting.1.title', 'Payroll move is due tomorrow')
            ->where('waiting.1.meta', $soon->key.' · 2 milestones left'));
});

test('the overview shows what happened, from the activity log', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);
    Activity::query()->create([
        'project_id' => $project->id,
        'user_id'    => $user->id,
        'event'      => ActivityEvent::MilestoneCompleted,
        'properties' => ['milestone' => 'Final files'],
        'created_at' => now()->subHour(),
    ]);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('activity.sinceYesterday', true)
            ->where('activity.items.0.actor.name', $user->name)
            ->where('activity.items.0.action', 'finished **Final files** in **Brand refresh**'));
});

test('the demo data fills every part of the overview', function () {
    $user = User::factory()->create();
    $this->artisan('app:demo:load', ['--user' => $user->email])->assertSuccessful();
    // Five projects due soon, and with teams, the person who asked to join one.
    $waiting = 5;
    // @kit teams
    $waiting = 6;
    // @end

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('hasProjects', true)
            ->where('counts.overdue', 1)
            ->where('figures.0.value', 15)
            ->where('activity.sinceYesterday', true)
            ->has('activity.items', 6)
            ->has('recent.rows', 5)
            ->where('recent.rows.0.demo', true)
            ->has('waiting', $waiting));
});
// @kit dashboard-layout:floating

test('the next project is the person\'s own, with the nearest due date', function () {
    $user = User::factory()->create();
    Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => 'Late one',
            'due_on' => '2026-12-14',
        ]);
    $next = Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => 'Brand refresh',
            'due_on' => '2026-12-20',
        ]);
    Milestone::factory()->for($next)->done()->create();
    Milestone::factory()->for($next)->create(['title' => 'Sign-off']);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('next.name', 'Brand refresh')
            ->where('next.lead', 'you')
            ->where('next.due', 'Sun 20 Dec')
            ->where('next.days', 3)
            ->where('next.milestone', 'Sign-off')
            ->where('next.milestones', [
                'done'  => 1,
                'total' => 2,
            ])
            ->where('progress.rows.0.name', 'Late one')
            ->where('progress.rows.0.urgency', 'overdue')
            ->where('progress.whole', [
                'done'  => 1,
                'total' => 2,
                'unit'  => 'Milestones',
            ])
            ->where('figures.0.about', 'of 2 projects')
            ->where('figures.0.share', 100));
});

test('due dates start yesterday with the late projects, and move a week at a time', function () {
    $user = User::factory()->create();
    $due = fn (string $name, string $day) => Project::factory()
        ->for($user, 'owner')
        ->create([
            'name'   => $name,
            'due_on' => $day,
        ]);
    $due('Next week', '2026-12-24');
    $due('Today', '2026-12-17');
    $due('Long late', '2026-12-01');

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('due.month', 'December 2026')
            ->where('due.days.0.date', '2026-12-16')
            ->where('due.days.1.today', true)
            ->where('due.days.1.count', 1)
            ->where('due.projects', fn ($projects) => $projects->pluck('urgency', 'name')->all() === [
                'Long late' => 'overdue',
                'Today'     => 'today',
            ]));

    $this->actingAs($user)
        ->get(route('overview', ['week' => 1]))
        ->assertInertia(fn ($page) => $page
            ->where('due.days.0.date', '2026-12-23')
            ->has('due.projects', 1)
            ->where('due.projects.0.name', 'Next week'));
});

test('a new account gets the days and empty bars', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('next', null)
            ->where('progress', null)
            ->has('due.days', 7)
            ->where('due.projects', [])
            ->where('figures.0.about', 'none yet')
            ->where('figures.0.share', 0));
});
// @end
