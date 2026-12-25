<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Models\Milestone;
use App\Models\ProjectFile;
use App\Enums\ActivityEvent;
use Database\Seeders\DemoSeeder;
use App\Http\Controllers\DemoDataController;

test('the demo command fills the sample account', function () {
    $this->artisan('app:demo:load')->assertSuccessful();

    $amara = User::query()->where('email', DemoSeeder::ACCOUNT['email'])->sole();

    $visible = Project::query()->visibleTo($amara)->where('is_demo', true)->count();

    expect($visible)->toBe(count(DemoSeeder::PROJECTS))
        ->and(Milestone::query()->count())->toBeGreaterThan(100)
        ->and(Activity::query()->count())->toBeGreaterThan(100);
});

test('some sample projects have files, a few of them shared in comments, and each one opens', function () {
    $this->artisan('app:demo:load')->assertSuccessful();

    $files = ProjectFile::query()->with(['activity', 'project'])->get();
    $amara = User::query()->where('email', DemoSeeder::ACCOUNT['email'])->sole();

    expect($files)->toHaveCount(count(array_merge(...array_values(DemoSeeder::FILES))))
        ->and($files->filter(fn (ProjectFile $file) => $file->activity?->event === ActivityEvent::Commented))->toHaveCount(3)
        ->and($files->every(fn (ProjectFile $file) => ProjectFile::disk()->exists($file->path)))->toBeTrue();

    $pdf = $files->firstWhere('name', 'brand-guide-v3.pdf');
    expect(ProjectFile::disk()->get($pdf->path))->toStartWith('%PDF-1.4');

    $this->actingAs($amara)
        ->get(route('projects.files.show', [$pdf->project, $pdf]))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('the demo command can fill an account by its email', function () {
    $tobi = User::factory()->create(['email' => 'tobi@example.com']);

    $this->artisan('app:demo:load', ['--user' => 'tobi@example.com'])
        ->expectsOutputToContain('Demo data loaded into tobi@example.com')
        ->assertSuccessful();

    // With teams, the sample people join Tobi's team.
    $people = 1;
    // @kit teams
    $people = 1 + count(DemoSeeder::PEOPLE);
    // @end

    expect(Project::query()->visibleTo($tobi)->count())->toBe(count(DemoSeeder::PROJECTS))
        ->and(User::query()->count())->toBe($people);
});

test('the demo command stops at an email nobody has', function () {
    $this->artisan('app:demo:load', ['--user' => 'nobody@example.com'])
        ->expectsOutputToContain('Sign up with it first, then run this again.')
        ->expectsOutputToContain('Or leave out --user to load it into a sample account')
        ->assertFailed();

    expect(Project::query()->count())->toBe(0);
});

test('loading it twice changes nothing', function () {
    $this->artisan('app:demo:load')->assertSuccessful();
    $this->artisan('app:demo:load')->assertSuccessful();

    expect(Project::query()->count())->toBe(count(DemoSeeder::PROJECTS));
});

test('projects are numbered in order, and keys follow the prefix', function () {
    config(['projects.prefix' => 'HAL']);
    $this->artisan('app:demo:load')->assertSuccessful();

    $numbers = Project::query()->orderBy('number')->pluck('number')->all();

    expect($numbers)->toBe(range(1, count(DemoSeeder::PROJECTS)))
        ->and(Project::query()->where('number', 1)->sole()->key)->toBe('HAL-1');
});

test('clearing removes the demo projects and keeps the ones people made', function () {
    $this->artisan('app:demo:load')->assertSuccessful();
    $own = Project::factory()->create();

    $this->artisan('app:demo:clear')
        ->expectsOutputToContain('Removed '.count(DemoSeeder::PROJECTS).' demo projects')
        ->assertSuccessful();

    expect(Project::query()->pluck('id')->all())->toBe([$own->id])
        ->and(Milestone::query()->count())->toBe(0)
        ->and(ProjectFile::query()->count())->toBe(0)
        ->and(ProjectFile::disk()->allFiles())->toBe([])
        ->and(Activity::query()->count())->toBe(0);
});

test('a new app starts empty, because the database seeder leaves the demo out', function () {
    $this->seed();

    expect(User::query()->where('email', DemoSeeder::ACCOUNT['email'])->exists())->toBeFalse()
        ->and(Project::query()->count())->toBe(0);
});

describe('the overview card', function () {
    beforeEach(fn () => config(['demo.enabled' => true]));

    test('loads demo data into your own account, step by step', function () {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('demo.store'))->assertOk();
        $lines = array_map(fn (string $line) => json_decode($line, true), array_filter(explode("\n", $response->streamedContent())));
        $steps = collect($lines)->pluck('step')->unique()->values()->all();

        expect($response->headers->get('Content-Type'))->toBe('application/x-ndjson')
            ->and($steps)->toBe(['projects', 'activity', 'finished'])
            ->and(end($lines))->toBe([
                'step'  => 'finished',
                'done'  => 24,
                'total' => 24,
            ])
            ->and(Project::query()->visibleTo($user)->where('is_demo', true)->count())->toBe(24);
    });

    test('removes only your own demo data', function () {
        $user = User::factory()->create();
        $other = User::factory()->create();
        Project::factory()->demo()->for($user, 'owner')->create();
        Project::factory()->demo()->for($other, 'owner')->create();
        $own = Project::factory()->for($user, 'owner')->create();

        $this->actingAs($user)
            ->delete(route('demo.destroy'))
            ->assertRedirect()
            ->assertSessionHas('success', 'Demo data removed.');

        expect(Project::query()->visibleTo($user)->pluck('id')->all())->toBe([$own->id])
            ->and(Project::query()->visibleTo($other)->count())->toBe(1);
    });

    test('Not now hides the card', function () {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('overview'))
            ->assertInertia(fn ($page) => $page->where('demo.card', true));

        $this->actingAs($user)
            ->post(route('demo.dismiss'))
            ->assertRedirect()
            ->assertCookie(DemoDataController::HIDDEN);

        $this->actingAs($user)
            ->withCookie(DemoDataController::HIDDEN, '1')
            ->get(route('overview'))
            ->assertInertia(fn ($page) => $page->where('demo.card', false));
    });

    test('is closed on a live site', function () {
        config(['demo.enabled' => false]);
        $user = User::factory()->create();

        $this->actingAs($user)->post(route('demo.store'))->assertNotFound();
        $this->actingAs($user)->delete(route('demo.destroy'))->assertNotFound();
        $this->actingAs($user)->post(route('demo.dismiss'))->assertNotFound();
        $this->actingAs($user)
            ->get(route('overview'))
            ->assertInertia(fn ($page) => $page->where('demo', null));
    });
});
