<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use App\Billing\Limits;
use App\Models\Project;
use App\Enums\ProjectStatus;
use Illuminate\Http\Request;
use App\Models\ProjectImport;
use App\Support\Import\Guess;
use App\Support\Import\CsvFile;
use Illuminate\Http\UploadedFile;
use App\Support\Import\ImportRows;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\ImportProjects;
use App\Http\Requests\Projects\ImportProjectsRequest;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Import projects from a CSV file, in four steps: upload, match columns, preview and done. The rows are kept on a
 * ProjectImport between steps, so each step is its own address and the browser's Back button works.
 *
 * @phpstan-import-type Row from ImportRows
 */
class ImportController extends Controller
{
    /**
     * The template's columns: the name, whether it is needed, and an example. They match the import's fields, so a
     * file made from it needs no matching.
     */
    public const array TEMPLATE = [
        ['name', true, 'Brand refresh'],
        ['status', false, 'planned, on track, at risk or done'],
        ['area', false, 'Design'],
        ['starts_on', false, '2026-11-03'],
        ['due_on', false, '2026-12-19'],
        ['description', false, 'What it is for, in a line or two'],
    ];

    private const array STEPS = ['upload', 'match', 'preview'];

    /**
     * Rows the preview table shows.
     */
    private const int PREVIEW_ROWS = 8;

    public function create(Request $request): Response
    {
        // @kit billing
        Limits::require($this->user($request), 'import', 'CSV import');
        // @end

        return $this->page('upload', null);
    }

    /**
     * Reads the file and makes the first guesses at its columns, its statuses and how its dates are written.
     */
    public function store(ImportProjectsRequest $request): RedirectResponse
    {
        /** @var UploadedFile $file */
        $file = $request->file('file');
        // @kit billing
        Limits::require($this->user($request), 'import', 'CSV import');
        // @end
        ['header' => $header, 'rows' => $rows] = CsvFile::read($file);

        $import = new ProjectImport([
            'user_id'   => $this->user($request)->id,
            'file_name' => basename($file->getClientOriginalName()),
            'file_size' => (int) $file->getSize(),
            'header'    => $header,
            'rows'      => $rows,
            'mapping'   => Guess::mapping($header),
            'statuses'  => [],
            'fixes'     => [],
            'skipped'   => [],
        ]);

        $read = new ImportRows($import->forceFill(['date_format' => 'dmy']));
        $import->statuses = Guess::statuses($read->statusValues());
        $import->date_format = Guess::dateFormat($read->dateValues())[0];
        $import->save();

        return to_route('projects.import.show', $import);
    }

    public function show(Request $request, ProjectImport $import): Response
    {
        $this->own($request, $import);

        $step = $import->imported_at ? 'done' : $request->string('step')->toString();

        return $this->page(in_array($step, [...self::STEPS, 'done'], true) ? $step : 'upload', $import);
    }

    /**
     * Saves the matched columns, the status for each value and the date format, then shows the preview.
     */
    public function update(ImportProjectsRequest $request, ProjectImport $import): RedirectResponse
    {
        $this->own($request, $import, editable: true);

        /** @var list<string|null> $mapping */
        $mapping = array_values(array_pad(array_slice((array) $request->validated('mapping'), 0, count($import->header)), count($import->header), null));

        $import->update([
            'mapping'     => $mapping,
            'statuses'    => $request->validated('statuses', []),
            'date_format' => $request->validated('date_format'),
        ]);

        return to_route('projects.import.show', [$import, 'step' => 'preview']);
    }

    /**
     * A fix from the Problems tab: a new value for one cell, or a row left out or brought back.
     */
    public function rows(ImportProjectsRequest $request, ProjectImport $import): RedirectResponse
    {
        $this->own($request, $import, editable: true);
        $row = $request->integer('row');

        if ($request->has('skip')) {
            $skipped = array_values(array_diff($import->skipped, [$row]));
            $import->update([
                'skipped' => $request->boolean('skip') ? [...$skipped, $row] : $skipped,
            ]);
        } else {
            $fixes = $import->fixes;
            $field = $request->string('field')->toString();
            $fixes[$row] = [...($fixes[$row] ?? []), $field => trim($request->string('value')->toString())];
            $import->update(['fixes' => $fixes]);
        }

        return back();
    }

    public function run(Request $request, ProjectImport $import, ImportProjects $projects): RedirectResponse
    {
        $this->own($request, $import, editable: true);

        if ((new ImportRows($import))->ready() === []) {
            return back()->with('error', 'No rows are ready to import. Fix one first.');
        }
        // @kit billing
        Limits::require($this->user($request), 'import', 'CSV import');
        Limits::projects($this->user($request), count((new ImportRows($import))->ready()));
        // @end

        $projects->run($import, $this->user($request));

        return to_route('projects.import.show', $import);
    }

    /**
     * Undo this import: deletes the projects it made.
     */
    public function undo(Request $request, ProjectImport $import, ImportProjects $projects): RedirectResponse
    {
        $this->own($request, $import);
        abort_if($import->imported_at === null || $import->undone_at !== null, 404);

        $count = $projects->undo($import);
        $days = (int) config('projects.keep_deleted_days');

        return to_route('projects.index')->with('success', "Import undone. The {$count} ".str('project')->plural($count)." it made can be restored for {$days} days.");
    }

    /**
     * Starts again: Remove on the upload step, and Cancel.
     */
    public function destroy(Request $request, ProjectImport $import): RedirectResponse
    {
        $this->own($request, $import, editable: true);
        $import->delete();

        return to_route('projects.import');
    }

    /**
     * projects-template.csv: the columns with one example row.
     */
    public function template(): StreamedResponse
    {
        return $this->csv('projects-template.csv', array_column(self::TEMPLATE, 0), [
            ['Brand refresh', 'on track', 'Design', '2026-11-03', '2026-12-19', 'New logo, colours and type for the spring launch.'],
        ]);
    }

    /**
     * The rows that are not imported, as in the file, with the reason beside each: "Download these rows" before the
     * import, and left-out-rows.csv after it.
     */
    public function leftOut(Request $request, ProjectImport $import): StreamedResponse
    {
        $this->own($request, $import);

        $rows = array_map(fn (array $row): array => [
            ...$import->rows[$row['number'] - 2],
            $row['problems'][0]['message'] ?? 'Left out by you.',
        ], (new ImportRows($import))->leftOut());

        return $this->csv('left-out-rows.csv', [...$import->header, 'Why it was left out'], $rows);
    }

    private function page(string $step, ?ProjectImport $import): Response
    {
        return Inertia::render('projects/Import', [
            'step'     => $step,
            'import'   => $import ? $this->data($import, $step) : null,
            'template' => array_map(fn (array $column): array => [
                'column'  => $column[0],
                'needed'  => $column[1],
                'example' => $column[2],
            ], self::TEMPLATE),
            'fields'   => collect(ProjectImport::FIELDS)->map(fn (string $label, string $value): array => [
                'value' => $value,
                'label' => $label,
            ])->values(),
            'formats'  => collect(ProjectImport::DATE_FORMATS)->map(fn (string $label, string $value): array => [
                'value' => $value,
                'label' => $label,
            ])->values(),
            'statuses' => ProjectStatus::options(),
            'limits'   => [
                'mb'   => ProjectImport::MAX_MB,
                'rows' => ProjectImport::MAX_ROWS,
            ],
            'keepDays' => (int) config('projects.keep_deleted_days'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function data(ProjectImport $import, string $step): array
    {
        $rows = new ImportRows($import);

        return [
            'id'          => $import->id,
            'fileName'    => $import->file_name,
            'fileSize'    => $import->file_size,
            'rowCount'    => count($import->rows),
            'columnCount' => count($import->header),
            'columns'     => array_map(fn (array $column): array => [
                ...$column,
                'values' => $this->values($import, $column['index']),
            ], $rows->columns()),
            'dateFormat' => $import->date_format,
            'dateGuess'  => Guess::dateFormat($rows->dateValues())[1],
            'preview'    => $step === 'preview' ? $this->preview($rows) : null,
            'done'       => $step === 'done' ? $this->done($import, $rows) : null,
        ];
    }

    /**
     * A column's different values with the status each becomes, for the status values block. Columns with more than
     * 20 different values are not statuses, so they have none.
     *
     * @return list<array{value: string, status: string}>|null
     */
    private function values(ProjectImport $import, int $column): ?array
    {
        $values = array_values(array_unique(array_filter(array_column($import->rows, $column), fn (string $value): bool => $value !== '')));

        if (count($values) > 20) {
            return null;
        }

        $guesses = Guess::statuses($values);

        return array_map(fn (string $value): array => [
            'value'  => $value,
            'status' => $import->statuses[$value] ?? $guesses[$value],
        ], $values);
    }

    /**
     * @return array<string, mixed>
     */
    private function preview(ImportRows $rows): array
    {
        $ready = $rows->ready();

        return [
            'total'     => count($rows->all()),
            'ready'     => count($ready),
            'problems'  => $rows->problemCount(),
            'leftOut'   => count($rows->leftOut()),
            'rows'      => array_map($this->previewRow(...), array_slice($rows->all(), 0, self::PREVIEW_ROWS)),
            'readyRows' => array_map($this->previewRow(...), array_slice($ready, 0, self::PREVIEW_ROWS)),
            'troubled'  => array_map(function (array $row): array {
                $problem = $row['problems'][0] ?? $row['first'];
                $field = $problem['field'] ?? 'name';

                return [
                    'number'     => $row['number'],
                    'name'       => $row['values']['name'],
                    'field'      => $field,
                    'fieldLabel' => ProjectImport::FIELDS[$field],
                    // As in the file, and as it is now.
                    'original' => $row['first']['value'] ?? $row['raw'][$field],
                    'value'    => $row['raw'][$field],
                    'message'  => $row['problems'][0]['message'] ?? null,
                    'skipped'  => $row['skipped'],
                ];
            }, $rows->troubled()),
        ];
    }

    /**
     * @param  Row  $row
     * @return array<string, mixed>
     */
    private function previewRow(array $row): array
    {
        $format = fn (?string $date): ?string => $date ?
            date('M j, Y', (int) strtotime($date)) :
            null;

        return [
            'number'  => $row['number'],
            'name'    => $row['values']['name'],
            'status'  => ProjectStatus::from($row['values']['status'])->toDisplay(),
            'area'    => $row['values']['area'],
            // A date that can't be read shows as written, marked.
            'starts'  => $format($row['values']['starts_on']) ?? ($row['raw']['starts_on'] ?: null),
            'due'     => $format($row['values']['due_on']) ?? ($row['raw']['due_on'] ?: null),
            'problem' => $row['problems'][0]['field'] ?? null,
            'skipped' => $row['skipped'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function done(ProjectImport $import, ImportRows $rows): array
    {
        $projects = $import->projects()->orderBy('number')->get();
        $leftOut = $rows->leftOut();

        return [
            'count'    => $projects->count(),
            'firstKey' => $projects->first()?->key,
            'lastKey'  => $projects->last()?->key,
            'projects' => $projects->take(4)
                ->map(fn (Project $project): array => [
                    'key'    => $project->key,
                    'name'   => $project->name,
                    'colour' => $project->colour,
                    'status' => $project->status->toDisplay(),
                ])
                ->values(),
            'leftOut'       => count($leftOut),
            'leftOutReason' => $this->reasons($leftOut),
            'undone'        => $import->undone_at !== null,
        ];
    }

    /**
     * Why rows were left out, as one sentence: "Row 27 had no name and row 40 was due before it started."
     *
     * @param  list<Row>  $rows
     */
    private function reasons(array $rows): ?string
    {
        if ($rows === []) {
            return null;
        }

        $why = function (array $row): string {
            $problem = $row['problems'][0] ?? null;

            return match (true) {
                $problem === null                                                => 'was left out by you',
                $problem['field'] === 'name' && $problem['value'] === ''         => 'had no name',
                str_starts_with($problem['message'], 'Due before it starts')     => 'was due before it started',
                in_array($problem['field'], ['starts_on', 'due_on'], true)       => 'had a date we could not read',
                default                                                          => 'had a '.mb_strtolower(ProjectImport::FIELDS[$problem['field']]).' that was too long',
            };
        };

        if (count($rows) > 3) {
            return count($rows).' rows had problems, such as row '.$rows[0]['number'].', which '.$why($rows[0]).'.';
        }

        $parts = array_map(fn (array $row): string => 'row '.$row['number'].' '.$why($row), $rows);
        $sentence = count($parts) > 1 ?
            implode(', ', array_slice($parts, 0, -1)).' and '.end($parts) :
            $parts[0];

        return ucfirst($sentence).'.';
    }

    /**
     * @param  list<string>  $header
     * @param  list<list<string>>  $rows
     */
    private function csv(string $name, array $header, array $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($header, $rows): void {
            $out = fopen('php://output', 'w');

            if ($out === false) {
                return;
            }

            foreach ([$header, ...$rows] as $line) {
                fputcsv($out, $line, ',', '"', '');
            }

            fclose($out);
        }, $name, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * Only the person who started an import can see it, and a finished one can no longer change.
     */
    private function own(Request $request, ProjectImport $import, bool $editable = false): void
    {
        abort_unless($import->user_id === $this->user($request)->id, 404);
        abort_if($editable && $import->imported_at !== null, 409, 'This file is already imported.');
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
