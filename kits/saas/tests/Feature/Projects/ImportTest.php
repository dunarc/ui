<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use App\Models\ProjectImport;
use Illuminate\Support\Carbon;
use Illuminate\Http\UploadedFile;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);
});

/**
 * @param  list<list<string>>  $rows
 */
function csvFile(array $rows, string $name = 'halcyon-projects.csv', string $delimiter = ','): UploadedFile
{
    $text = implode("\n", array_map(fn (array $row): string => implode($delimiter, array_map(
        fn (string $cell): string => str_contains($cell, $delimiter) || str_contains($cell, '"') ? '"'.str_replace('"', '""', $cell).'"' : $cell,
        $row,
    )), $rows))."\n";

    return UploadedFile::fake()->createWithContent($name, $text);
}

/**
 * The file from the boards: its own column names, its own status words and day/month/year dates.
 */
function sampleFile(): UploadedFile
{
    return csvFile([
        ['Project', 'State', 'Team', 'Kickoff', 'Deadline', 'Notes', 'Lead'],
        ['Brand refresh', 'Active', 'Design', '03/11/2026', '19/12/2026', 'New logo, palette and type.', 'Zainab Musa'],
        ['Mobile app v2', 'Active', 'Product', '10/11/2026', '31/01/2027', '', 'Kofi Mensah'],
        ['Lagos launch', 'Not started', 'Growth', '01/12/2026', '14/02/2027', '', 'Ifeoma Obi'],
        ['Investor update', 'Blocked', 'Finance', '15/12/2026', '01/12/2026', '', 'Amara Okafor'],
        ['', 'Finished', 'Support', '', '', '', ''],
        ['Website copy', 'Blocked', 'Growth', '20/11/2026', '31/02/2026', '', ''],
        ['Help centre', 'Finished', 'Support', '01/09/2026', '30/10/2026', '', ''],
    ]);
}

function startImport(User $user, ?UploadedFile $file = null): ProjectImport
{
    test()->actingAs($user)
        ->post(route('projects.import.store'), ['file' => $file ?? sampleFile()])
        ->assertRedirect();

    return ProjectImport::query()->latest('id')->firstOrFail();
}

function matchSample(User $user, ProjectImport $import): void
{
    test()->actingAs($user)
        ->put(route('projects.import.update', $import), [
            'mapping'     => ['name', 'status', 'area', 'starts_on', 'due_on', 'description', null],
            'statuses'    => [
                'Active'      => 'on_track',
                'Not started' => 'planned',
                'Blocked'     => 'at_risk',
                'Finished'    => 'done',
            ],
            'date_format' => 'dmy',
        ])
        ->assertRedirect(route('projects.import.show', [$import, 'step' => 'preview']));
}

test('the template has the columns the import knows, with an example row', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('projects.import.template'))->assertOk();

    expect($response->streamedContent())->toStartWith("name,status,area,starts_on,due_on,description\n\"Brand refresh\",\"on track\"")
        ->and($response->headers->get('Content-Disposition'))->toContain('projects-template.csv');
});

test('an upload is read, and its columns, statuses and date format are guessed', function () {
    $user = User::factory()->create();
    $import = startImport($user);

    expect($import->mapping)->toBe(['name', 'status', 'area', 'starts_on', 'due_on', 'description', null])
        ->and($import->statuses)->toBe([
            'Active'      => 'on_track',
            'Not started' => 'planned',
            'Blocked'     => 'at_risk',
            'Finished'    => 'done',
        ])
        ->and($import->date_format)->toBe('dmy')
        ->and($import->rows)->toHaveCount(7);

    $this->actingAs($user)
        ->get(route('projects.import.show', [$import, 'step' => 'match']))
        ->assertInertia(fn ($page) => $page
            ->component('projects/Import')
            ->where('step', 'match')
            ->where('import.rowCount', 7)
            ->where('import.columnCount', 7)
            ->where('import.dateGuess', '15/12/2026')
            ->where('import.columns.0.samples', 'Brand refresh, Mobile app v2, Lagos launch')
            ->where('import.columns.1.values.1', [
                'value'  => 'Not started',
                'status' => 'planned',
            ])
            ->where('import.columns.6.field', null));
});

test('the preview counts ready rows and says what stops the others', function () {
    $user = User::factory()->create();
    $import = startImport($user);
    matchSample($user, $import);

    $this->actingAs($user)
        ->get(route('projects.import.show', [$import, 'step' => 'preview']))
        ->assertInertia(fn ($page) => $page
            ->where('import.preview.total', 7)
            ->where('import.preview.ready', 4)
            ->where('import.preview.problems', 3)
            ->where('import.preview.rows.0.starts', 'Nov 3, 2026')
            ->where('import.preview.rows.0.status.label', 'On track')
            ->where('import.preview.rows.5.due', '31/02/2026')
            ->where('import.preview.rows.5.problem', 'due_on')
            ->where('import.preview.troubled.0.message', 'Due before it starts, on 15/12/2026.')
            ->where('import.preview.troubled.1.field', 'name')
            ->where('import.preview.troubled.1.message', 'Every project needs a name.')
            ->where('import.preview.troubled.2.message', 'February has no 31st.')
            ->where('import.preview.troubled.2.original', '31/02/2026'));
});

test('fixing a value or leaving a row out changes what is imported', function () {
    $user = User::factory()->create();
    $import = startImport($user);
    matchSample($user, $import);

    $this->actingAs($user)
        ->patch(route('projects.import.rows', $import), [
            'row'   => 7,
            'field' => 'due_on',
            'value' => '28/02/2027',
        ])
        ->assertRedirect();
    $this->actingAs($user)
        ->patch(route('projects.import.rows', $import), [
            'row'  => 6,
            'skip' => true,
        ])
        ->assertRedirect();

    $this->actingAs($user)
        ->get(route('projects.import.show', [$import, 'step' => 'preview']))
        ->assertInertia(fn ($page) => $page
            ->where('import.preview.ready', 5)
            ->where('import.preview.problems', 1)
            ->where('import.preview.leftOut', 2)
            ->where('import.preview.troubled.2.message', null)
            ->where('import.preview.troubled.2.value', '28/02/2027')
            ->where('import.preview.troubled.2.original', '31/02/2026')
            ->where('import.preview.troubled.1.skipped', true));
});

test('importing makes a project of each ready row, in order, and the done page lists them', function () {
    $user = User::factory()->create();
    Project::factory()->for($user, 'owner')->create();
    $import = startImport($user);
    matchSample($user, $import);

    $this->actingAs($user)
        ->post(route('projects.import.run', $import))
        ->assertRedirect(route('projects.import.show', $import));

    $projects = Project::query()->where('import_id', $import->id)->orderBy('number')->get();
    $first = Activity::query()
        ->with('project')
        ->where('event', ActivityEvent::Imported)
        ->first();

    expect($projects->pluck('name')->all())->toBe(['Brand refresh', 'Mobile app v2', 'Lagos launch', 'Help centre'])
        ->and($projects[0]->status)->toBe(ProjectStatus::OnTrack)
        ->and($projects[0]->due_on?->toDateString())->toBe('2026-12-19')
        ->and($projects[0]->description)->toBe('New logo, palette and type.')
        ->and($projects[3]->status)->toBe(ProjectStatus::Done)
        ->and($projects[3]->completed_at)->not->toBeNull()
        ->and(Activity::query()->where('event', ActivityEvent::Imported)->count())->toBe(4)
        ->and($first?->sentence())->toBe('imported **Brand refresh** from a CSV file');

    $this->actingAs($user)
        ->get(route('projects.import.show', [$import, 'step' => 'match']))
        ->assertInertia(fn ($page) => $page
            ->where('step', 'done')
            ->where('import.done.count', 4)
            ->where('import.done.firstKey', 'HAL-2')
            ->where('import.done.lastKey', 'HAL-5')
            ->has('import.done.projects', 4)
            ->where('import.done.leftOut', 3)
            ->where('import.done.leftOutReason', 'Row 5 was due before it started, row 6 had no name and row 7 had a date we could not read.'));

    $csv = $this->actingAs($user)
        ->get(route('projects.import.left-out', $import))
        ->streamedContent();
    expect($csv)->toStartWith("Project,State,Team,Kickoff,Deadline,Notes,Lead,\"Why it was left out\"\n")
        ->and($csv)->toContain('"February has no 31st."');

    // A finished import no longer changes.
    $this->actingAs($user)->post(route('projects.import.run', $import))->assertStatus(409);
});

test('undo deletes the projects it made, and they can be restored', function () {
    $user = User::factory()->create();
    $own = Project::factory()->for($user, 'owner')->create();
    $import = startImport($user);
    matchSample($user, $import);
    $this->actingAs($user)->post(route('projects.import.run', $import));

    $this->actingAs($user)
        ->delete(route('projects.import.undo', $import))
        ->assertRedirect(route('projects.index'))
        ->assertSessionHas('success', 'Import undone. The 4 projects it made can be restored for 30 days.');

    expect(Project::query()->pluck('id')->all())->toBe([$own->id])
        ->and(Project::onlyTrashed()->where('import_id', $import->id)->count())->toBe(4)
        ->and($import->refresh()->undone_at)->not->toBeNull();

    $this->actingAs($user)->delete(route('projects.import.undo', $import))->assertNotFound();
});

test('every project needs a column for its name, and a field takes one column', function () {
    $user = User::factory()->create();
    $import = startImport($user);

    $this->actingAs($user)
        ->put(route('projects.import.update', $import), [
            'mapping'     => [null, 'status'],
            'date_format' => 'dmy',
        ])
        ->assertSessionHasErrors(['mapping' => 'Match a column to Name. Every project needs one.']);
    $this->actingAs($user)
        ->put(route('projects.import.update', $import), [
            'mapping'     => ['name', 'name'],
            'date_format' => 'dmy',
        ])
        ->assertSessionHasErrors(['mapping' => 'Each field can take one column. Leave the others out.']);
});

test('files with semicolons, a byte order mark or Windows characters are read', function () {
    $user = User::factory()->create();
    $text = "\xEF\xBB\xBFname;status;due_on\nCaf\xE9 menu;done;2026-12-19\n";
    $import = startImport($user, UploadedFile::fake()->createWithContent('menu.csv', mb_convert_encoding("name;status;due_on\nCafé menu;done;2026-12-19\n", 'Windows-1252', 'UTF-8')));

    expect($import->header)->toBe(['name', 'status', 'due_on'])
        ->and($import->rows)->toBe([['Café menu', 'done', '2026-12-19']])
        ->and($import->date_format)->toBe('ymd');

    $import = startImport($user, UploadedFile::fake()->createWithContent('bom.csv', $text));
    expect($import->header[0])->toBe('name');
});

test('a file with no rows, or not a CSV file, is turned away', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('projects.import.store'), ['file' => csvFile([['name', 'status']])])
        ->assertSessionHasErrors(['file' => 'The file has no rows under its first one. The first row names the columns.']);
    $this->actingAs($user)
        ->post(route('projects.import.store'), ['file' => UploadedFile::fake()->image('photo.png')])
        ->assertSessionHasErrors(['file' => 'That is not a CSV file. Save the sheet as CSV first, then try again.']);
    expect(ProjectImport::query()->count())->toBe(0);
});

test('an import belongs to the person who started it, and Remove starts again', function () {
    $user = User::factory()->create();
    $import = startImport($user);

    $this->actingAs(User::factory()->create())
        ->get(route('projects.import.show', $import))
        ->assertNotFound();

    $this->actingAs($user)
        ->delete(route('projects.import.destroy', $import))
        ->assertRedirect(route('projects.import'));
    expect(ProjectImport::query()->count())->toBe(0);
});

test('imports left half done are pruned after a day', function () {
    $user = User::factory()->create();
    $old = startImport($user);
    Carbon::setTestNow(now()->addDays(2));
    $fresh = startImport($user);

    $this->artisan('model:prune', ['--model' => [ProjectImport::class]])->assertSuccessful();

    expect(ProjectImport::query()->pluck('id')->all())->toBe([$fresh->id]);
});
