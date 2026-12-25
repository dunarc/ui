<?php

namespace App\Support\Import;

use Carbon\CarbonImmutable;
use App\Enums\ProjectStatus;
use App\Models\ProjectImport;
use App\Http\Requests\Projects\SaveProjectRequest;

/**
 * Reads an import's rows through its matched columns, its status values, its date format and the fixes made on the
 * Problems tab: what each row becomes, and what stops it. Row numbers count the header as row 1, as a spreadsheet does.
 *
 * @phpstan-type Problem array{field: string, value: string, message: string}
 * @phpstan-type Row array{number: int, values: array{name: string, status: string, area: string|null, starts_on: string|null, due_on: string|null, description: string|null}, raw: array<string, string>, problems: list<Problem>, first: Problem|null, skipped: bool}
 */
final class ImportRows
{
    /** @var list<Row>|null */
    private ?array $rows = null;

    public function __construct(private ProjectImport $import) {}

    /**
     * @return list<Row>
     */
    public function all(): array
    {
        return $this->rows ??= array_map(
            fn (array $cells, int $index): array => $this->row($index + 2, $cells),
            $this->import->rows,
            array_keys($this->import->rows),
        );
    }

    /**
     * Rows that will be imported.
     *
     * @return list<Row>
     */
    public function ready(): array
    {
        return array_values(array_filter($this->all(), fn (array $row): bool => ! $row['skipped'] && $row['problems'] === []));
    }

    /**
     * Rows that stay out: those with a problem, and those left out on purpose.
     *
     * @return list<Row>
     */
    public function leftOut(): array
    {
        return array_values(array_filter($this->all(), fn (array $row): bool => $row['skipped'] || $row['problems'] !== []));
    }

    /**
     * Rows the Problems tab lists: any that had a problem in the file, fixed or not, and any left out.
     *
     * @return list<Row>
     */
    public function troubled(): array
    {
        return array_values(array_filter($this->all(), fn (array $row): bool => $row['first'] !== null || $row['skipped']));
    }

    /**
     * Rows still waiting on a fix.
     */
    public function problemCount(): int
    {
        return count(array_filter($this->all(), fn (array $row): bool => ! $row['skipped'] && $row['problems'] !== []));
    }

    /**
     * The different values of the status column, in the order they first appear.
     *
     * @return list<string>
     */
    public function statusValues(): array
    {
        $column = array_search('status', $this->import->mapping, true);

        if ($column === false) {
            return [];
        }

        return array_values(array_unique(array_filter(array_column($this->import->rows, $column), fn (string $value): bool => $value !== '')));
    }

    /**
     * Each column with its first values and the field it becomes.
     *
     * @return list<array{index: int, name: string, samples: string, field: string|null}>
     */
    public function columns(): array
    {
        return array_map(fn (string $name, int $index): array => [
            'index'   => $index,
            'name'    => $name,
            'samples' => implode(', ', array_slice(array_values(array_unique(array_filter(array_column($this->import->rows, $index), fn (string $value): bool => $value !== ''))), 0, 3)),
            'field'   => $this->import->mapping[$index] ?? null,
        ], $this->import->header, array_keys($this->import->header));
    }

    /**
     * Every value in the columns matched to dates, for guessing their format.
     *
     * @return list<string>
     */
    public function dateValues(): array
    {
        $values = [];

        foreach (['starts_on', 'due_on'] as $field) {
            $column = array_search($field, $this->import->mapping, true);

            if ($column !== false) {
                // Spreading numbers the values again, so they stay a list.
                $values = [...$values, ...array_filter(array_column($this->import->rows, $column), fn (string $value): bool => $value !== '')];
            }
        }

        return $values;
    }

    /**
     * Reads one date as the import's format says. Dates written as 2026-12-19 work whatever the format.
     *
     * @return array{date: string|null, error: string|null}
     */
    public function date(string $value): array
    {
        if ($value === '') {
            return [
                'date'  => null,
                'error' => null,
            ];
        }

        $format = $this->import->date_format;
        $example = match ($format) {
            'mdy'   => '12/19/2026',
            'ymd'   => '2026-12-19',
            default => '19/12/2026',
        };

        if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $value, $parts)) {
            [, $year, $month, $day] = $parts;
        } elseif ($format !== 'ymd' && preg_match('/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/', $value, $parts)) {
            [, $first, $second, $year] = $parts;
            [$day, $month] = $format === 'mdy' ? [$second, $first] : [$first, $second];
            $year = strlen($year) === 2 ? '20'.$year : $year;
        } else {
            return [
                'date'  => null,
                'error' => "Not a date we can read. Write it as {$example}.",
            ];
        }

        [$year, $month, $day] = [(int) $year, (int) $month, (int) $day];

        if ($month < 1 || $month > 12) {
            return [
                'date'  => null,
                'error' => "There is no month {$month}. Write it as {$example}.",
            ];
        }

        if (! checkdate($month, $day, $year)) {
            $name = CarbonImmutable::create($year, $month)?->format('F') ?? 'That month';

            return [
                'date'  => null,
                'error' => "{$name} has no ".self::ordinal($day).'.',
            ];
        }

        return [
            'date'  => sprintf('%04d-%02d-%02d', $year, $month, $day),
            'error' => null,
        ];
    }

    /**
     * @param  list<string>  $cells
     * @return Row
     */
    private function row(int $number, array $cells): array
    {
        $file = $this->raw($cells);
        $fixed = [...$file, ...($this->import->fixes[$number] ?? [])];
        $values = $this->values($fixed);
        $problems = $this->problems($fixed);

        return [
            'number'   => $number,
            'values'   => $values,
            'raw'      => $fixed,
            'problems' => $problems,
            // The problem the file came with, which the Problems tab shows even once it is fixed.
            'first'    => $this->problems($file)[0] ?? null,
            'skipped'  => in_array($number, $this->import->skipped, true),
        ];
    }

    /**
     * The row's cells by field, for the columns that are matched.
     *
     * @param  list<string>  $cells
     * @return array<string, string>
     */
    private function raw(array $cells): array
    {
        $raw = array_fill_keys(array_keys(ProjectImport::FIELDS), '');

        foreach ($this->import->mapping as $index => $field) {
            if ($field !== null && isset($raw[$field])) {
                $raw[$field] = $cells[$index] ?? '';
            }
        }

        return $raw;
    }

    /**
     * @param  array<string, string>  $raw
     * @return array{name: string, status: string, area: string|null, starts_on: string|null, due_on: string|null, description: string|null}
     */
    private function values(array $raw): array
    {
        return [
            'name'        => $raw['name'] ?? '',
            // Empty cells become Planned, and so do values nobody matched.
            'status'      => $this->import->statuses[$raw['status'] ?? ''] ?? ProjectStatus::Planned->value,
            'area'        => ($raw['area'] ?? '') ?: null,
            'starts_on'   => $this->date($raw['starts_on'] ?? '')['date'],
            'due_on'      => $this->date($raw['due_on'] ?? '')['date'],
            'description' => ($raw['description'] ?? '') ?: null,
        ];
    }

    /**
     * What stops the row, as the New project dialog would say it.
     *
     * @param  array<string, string>  $raw
     * @return list<Problem>
     */
    private function problems(array $raw): array
    {
        $problems = [];
        $add = function (string $field, string $message) use (&$problems, $raw): void {
            $problems[] = [
                'field'   => $field,
                'value'   => $raw[$field] ?? '',
                'message' => $message,
            ];
        };

        $name = $raw['name'] ?? '';

        if ($name === '') {
            $add('name', 'Every project needs a name.');
        } elseif (mb_strlen($name) > 120) {
            $add('name', 'Keep the name to 120 characters.');
        }

        if (mb_strlen($raw['area'] ?? '') > 40) {
            $add('area', 'Keep the area to 40 characters.');
        }

        if (mb_strlen($raw['description'] ?? '') > SaveProjectRequest::DESCRIPTION_MAX) {
            $add('description', 'Keep the description under '.number_format(SaveProjectRequest::DESCRIPTION_MAX).' characters.');
        }

        $starts = $this->date($raw['starts_on'] ?? '');
        $due = $this->date($raw['due_on'] ?? '');

        if ($starts['error'] !== null) {
            $add('starts_on', $starts['error']);
        }

        if ($due['error'] !== null) {
            $add('due_on', $due['error']);
        } elseif ($starts['date'] !== null && $due['date'] !== null && $due['date'] < $starts['date']) {
            $add('due_on', "Due before it starts, on {$raw['starts_on']}.");
        }

        return $problems;
    }

    private static function ordinal(int $day): string
    {
        $suffix = in_array($day % 100, [11, 12, 13], true) ?
            'th' :
            (['th', 'st', 'nd', 'rd'][$day % 10] ?? 'th');

        return $day.$suffix;
    }
}
