<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Models\ProjectFile;
use App\Enums\ActivityEvent;
use Illuminate\Support\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);
});

function uploadTo(Project $project, User $user, UploadedFile $file): ProjectFile
{
    test()->actingAs($user)
        ->postJson(route('projects.files.store', $project), ['file' => $file])
        ->assertCreated();

    return ProjectFile::query()->latest('id')->firstOrFail();
}

test('an upload is kept on the private disk and answers in the media library\'s shape', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)
        ->postJson(route('projects.files.store', $project), ['file' => UploadedFile::fake()
            ->image('moodboard.png', 640, 480)])
        ->assertCreated()
        ->assertJson([
            'name'       => 'moodboard.png',
            'kind'       => 'image',
            'width'      => 640,
            'height'     => 480,
            'uploadedBy' => ['name' => 'Amara Okafor'],
            'edited'     => false,
            'badge'      => null,
        ]);

    $file = ProjectFile::query()->sole();
    expect($file->path)->toStartWith("projects/{$project->id}/");
    Storage::disk('local')->assertExists($file->path);
});

test('files added close together share one line in the activity', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    uploadTo($project, $user, UploadedFile::fake()->create('brief.pdf', 120, 'application/pdf'));
    uploadTo($project, $user, UploadedFile::fake()->create('budget.xlsx', 40, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));

    Carbon::setTestNow(now()->addMinutes(30));
    uploadTo($project, $user, UploadedFile::fake()->create('notes.txt', 2, 'text/plain'));

    $lines = Activity::query()->where('event', ActivityEvent::FilesAdded)->oldest('id')->get();
    expect($lines)->toHaveCount(2)
        ->and($lines[0]->sentence(false))->toBe('added 2 files')
        ->and($lines[1]->sentence())->toBe("added a file to **{$project->name}**");

    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page
            ->where('files.total', 3)
            ->has('files.recent', 3)
            ->where('files.recent.0.name', 'notes.txt')
            ->where('activity.items.1.files.0.name', 'brief.pdf')
            ->where('activity.items.1.files.1.name', 'budget.xlsx'));
});

test('the list searches, filters by kind and sorts', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    uploadTo($project, $user, UploadedFile::fake()->create('brief.pdf', 120, 'application/pdf'));
    uploadTo($project, $user, UploadedFile::fake()->image('logo.png'))->update(['caption' => 'Final logo on white']);
    uploadTo($project, $user, UploadedFile::fake()->image('poster.jpg'));

    $list = fn (array $query) => $this->actingAs($user)
        ->getJson(route('projects.files.index', [$project, ...$query]))
        ->assertOk();

    $list(['search' => 'final logo'])->assertJsonCount(1, 'files')
        ->assertJsonPath('files.0.name', 'logo.png');
    $list([
        'kinds' => ['image'],
        'sort'  => 'name',
    ])->assertJsonPath('total', 2)->assertJsonPath('files.0.name', 'logo.png');
    $list(['sort' => 'largest'])->assertJsonPath('files.0.name', 'brief.pdf');
    $list(['perPage' => 2])->assertJsonCount(2, 'files')->assertJsonPath('total', 3);
});

test('a file opens in the browser when it can be shown, and downloads when not', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $picture = uploadTo($project, $user, UploadedFile::fake()->image('logo.png'));
    $page = uploadTo($project, $user, UploadedFile::fake()->createWithContent('notes.html', '<script>alert(1)</script>'));

    $this->actingAs($user)
        ->get(route('projects.files.show', [$project, $picture]))
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Content-Security-Policy', 'sandbox')
        ->assertHeader('Content-Disposition', 'inline; filename=logo.png');

    $this->actingAs($user)
        ->get(route('projects.files.show', [$project, $picture, 'download' => 1]))
        ->assertHeader('Content-Disposition', 'attachment; filename=logo.png');

    $this->actingAs($user)
        ->get(route('projects.files.show', [$project, $page]))
        ->assertHeader('Content-Disposition', 'attachment; filename=notes.html');
});

test('words change, an edited picture keeps its original until it is restored', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $file = uploadTo($project, $user, UploadedFile::fake()->image('logo.png', 400, 400));
    $first = $file->path;

    $this->actingAs($user)
        ->patchJson(route('projects.files.update', [$project, $file]), [
            'alt'     => 'The logo on white',
            'caption' => 'Final',
        ])
        ->assertOk()
        ->assertJson([
            'alt'     => 'The logo on white',
            'caption' => 'Final',
        ]);

    $this->actingAs($user)
        ->postJson(route('projects.files.replace', [$project, $file]), [
            'file'   => UploadedFile::fake()->image('blob.png', 200, 200),
            'edited' => true,
        ])
        ->assertOk()
        ->assertJson([
            'name'   => 'logo.png',
            'width'  => 200,
            'edited' => true,
        ]);

    expect($file->refresh()->original_path)->toBe($first);
    Storage::disk('local')->assertExists([$first, $file->path]);

    $edited = $file->path;
    $this->actingAs($user)
        ->postJson(route('projects.files.restore', [$project, $file]))
        ->assertOk()
        ->assertJson([
            'width'  => 400,
            'edited' => false,
        ]);

    Storage::disk('local')->assertMissing($edited);
    expect($file->refresh()->path)->toBe($first);
});

test('deleting files removes them from the disk, and the line that only showed them', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $one = uploadTo($project, $user, UploadedFile::fake()->create('a.pdf', 10, 'application/pdf'));
    $two = uploadTo($project, $user, UploadedFile::fake()->create('b.pdf', 10, 'application/pdf'));

    $this->actingAs($user)
        ->deleteJson(route('projects.files.destroy', $project), ['ids' => [(string) $one->id]])
        ->assertJson(['deleted' => 1]);
    expect(Activity::query()->where('event', ActivityEvent::FilesAdded)->count())->toBe(1);
    Storage::disk('local')->assertMissing($one->path);

    $this->actingAs($user)
        ->deleteJson(route('projects.files.destroy', $project), ['ids' => [(string) $two->id]]);
    expect(Activity::query()->count())->toBe(0);
});

test('a comment can share files, which show in the Files tab marked as from a comment', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)
        ->post(route('projects.comments.store', $project), [
            'body'  => 'The palette, with the darker green.',
            'files' => [UploadedFile::fake()->create('palette.ase', 4, 'application/octet-stream')],
        ])
        ->assertRedirect();

    $this->actingAs($user)
        ->getJson(route('projects.files.index', $project))
        ->assertJsonPath('files.0.name', 'palette.ase')
        ->assertJsonPath('files.0.badge', 'In a comment');

    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page
            ->where('activity.total', 1)
            ->where('activity.items.0.action', 'commented')
            ->where('activity.items.0.files.0.name', 'palette.ase'));
});

test('an archived project\'s files open but do not change, and other people\'s files stay out of reach', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $file = uploadTo($project, $user, UploadedFile::fake()->image('logo.png'));
    $project->update(['archived_at' => now()]);

    $this->actingAs($user)->get(route('projects.files.show', [$project, $file]))->assertOk();
    $this->actingAs($user)
        ->postJson(route('projects.files.store', $project), ['file' => UploadedFile::fake()
            ->image('new.png')])
        ->assertForbidden();
    $this->actingAs($user)
        ->deleteJson(route('projects.files.destroy', $project), ['ids' => [(string) $file->id]])
        ->assertForbidden();

    $stranger = User::factory()->create();
    $this->actingAs($stranger)
        ->get(route('projects.files.show', [$project, $file]))
        ->assertNotFound();
});

test('uploads larger than the limit are turned away with the limit in the message', function () {
    config(['projects.files.max_mb' => 1]);
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)
        ->postJson(route('projects.files.store', $project), ['file' => UploadedFile::fake()
            ->create('huge.mov', 2048, 'video/quicktime')])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['file' => 'Too large. The limit is 1 MB.']);
});

test('a project deleted for good takes its files with it', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $file = uploadTo($project, $user, UploadedFile::fake()->image('logo.png'));

    $project->forceDelete();

    Storage::disk('local')->assertMissing($file->path);
    expect(ProjectFile::query()->count())->toBe(0);
});
