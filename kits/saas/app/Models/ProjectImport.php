<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A CSV file being imported as projects, from the upload to Undo. The rows are kept, not the file.
 *
 * @property int $user_id
 * @property string $file_name
 * @property int $file_size
 * @property list<string> $header
 * @property list<list<string>> $rows
 * @property list<string|null> $mapping
 * @property array<string, string> $statuses
 * @property string $date_format
 * @property array<int|string, array<string, string>> $fixes
 * @property list<int> $skipped
 * @property Carbon|null $imported_at
 * @property Carbon|null $undone_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class ProjectImport extends Model
{
    use Prunable;

    /**
     * The fields a column can become, with the names the page shows.
     */
    public const array FIELDS = [
        'name'        => 'Name',
        'status'      => 'Status',
        'area'        => 'Area',
        'starts_on'   => 'Start date',
        'due_on'      => 'Due date',
        'description' => 'Description',
    ];

    /**
     * How dates in the file are written.
     */
    public const array DATE_FORMATS = [
        'dmy' => 'Day/month/year, such as 19/12/2026',
        'mdy' => 'Month/day/year, such as 12/19/2026',
        'ymd' => 'Year-month-day, such as 2026-12-19',
    ];

    public const int MAX_ROWS = 1000;

    public const int MAX_COLUMNS = 50;

    /**
     * The largest file, in megabytes.
     */
    public const int MAX_MB = 5;

    /**
     * Who is importing.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The projects it made, deleted ones included.
     *
     * @return HasMany<Project, $this>
     */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'import_id')->withTrashed();
    }

    /**
     * Imports left at an early step are gone after a day. Finished ones go once Undo can no longer bring the
     * projects back.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()
            ->where(fn (Builder $query) => $query->whereNull('imported_at')->where('created_at', '<=', now()->subDay()))
            ->orWhere('imported_at', '<=', now()->subDays((int) config('projects.keep_deleted_days')));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'file_size'   => 'integer',
            'header'      => 'array',
            'rows'        => 'array',
            'mapping'     => 'array',
            'statuses'    => 'array',
            'fixes'       => 'array',
            'skipped'     => 'array',
            'imported_at' => 'datetime',
            'undone_at'   => 'datetime',
        ];
    }
}
