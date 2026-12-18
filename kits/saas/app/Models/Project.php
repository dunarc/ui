<?php

namespace App\Models;

use App\Enums\StatusColour;
use Carbon\CarbonInterface;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use Illuminate\Support\Carbon;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * The sample record. Each one belongs to the account that owns it.
 *
 * @property int $owner_id
 * @property int $number
 * @property string $name
 * @property string|null $area
 * @property string $colour
 * @property string|null $description
 * @property ProjectStatus $status
 * @property Carbon|null $starts_on
 * @property Carbon|null $due_on
 * @property Carbon|null $completed_at
 * @property Carbon|null $archived_at
 * @property bool $is_demo
 * @property int|null $deleted_by
 * @property int|null $import_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property int|null $milestones_count
 * @property int|null $completed_milestones_count
 * @property int|null $activities_count
 * @property-read string $key
 */
#[Guarded(['id'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory, Prunable, SoftDeletes;

    /**
     * The person it belongs to.
     *
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * Who deleted it, while it can still be restored.
     *
     * @return BelongsTo<User, $this>
     */
    public function deletedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'deleted_by');
    }

    /**
     * @return HasMany<Milestone, $this>
     */
    public function milestones(): HasMany
    {
        return $this->hasMany(Milestone::class)->orderBy('position');
    }

    /**
     * @return HasMany<Activity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }

    /**
     * @return HasMany<Comment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    /**
     * The CSV import that made it, if one did.
     *
     * @return BelongsTo<ProjectImport, $this>
     */
    public function import(): BelongsTo
    {
        return $this->belongsTo(ProjectImport::class, 'import_id');
    }

    /**
     * @return HasMany<ProjectFile, $this>
     */
    public function files(): HasMany
    {
        return $this->hasMany(ProjectFile::class);
    }

    /**
     * The people who pinned it to their side menu.
     *
     * @return BelongsToMany<User, $this>
     */
    public function pinnedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'pinned_projects')->withTimestamps();
    }

    /**
     * Only the projects this person can see.
     *
     * @param  Builder<Project>  $query
     */
    public function scopeVisibleTo(Builder $query, User $user): void
    {
        $query->where('owner_id', $user->id);
    }

    /**
     * Leaves out archived projects, as the lists and the overview do.
     *
     * @param  Builder<Project>  $query
     */
    public function scopeNotArchived(Builder $query): void
    {
        $query->whereNull('archived_at');
    }

    /**
     * Counts its milestones, for progress().
     *
     * @param  Builder<Project>  $query
     */
    public function scopeWithProgress(Builder $query): void
    {
        $query->withCount([
            'milestones',
            'milestones as completed_milestones_count' => fn (Builder $milestones) => $milestones->whereNotNull('completed_at'),
        ]);
    }

    /**
     * How much is done, from 0 to 100: the share of its milestones done. Load it with withProgress().
     */
    public function progress(): int
    {
        if ($this->status === ProjectStatus::Done) {
            return 100;
        }

        $total = (int) $this->milestones_count;

        return $total === 0 ? 0 : (int) round((int) $this->completed_milestones_count / $total * 100);
    }

    /**
     * Its due date passed before it was done.
     */
    public function isOverdue(CarbonInterface $today): bool
    {
        return $this->status !== ProjectStatus::Done
            && $this->due_on !== null
            && $this->due_on->toDateString() < $today->toDateString();
    }

    /**
     * The status for XStatusBadge, with "Overdue" in place of it once the due date has passed.
     *
     * @return array{value: int|string, label: string, colour: string}
     */
    public function statusDisplay(CarbonInterface $today): array
    {
        if ($this->isOverdue($today)) {
            return ['value' => 'overdue', 'label' => 'Overdue', 'colour' => StatusColour::Danger->value];
        }

        return $this->status->toDisplay();
    }

    /**
     * Writes a line of its history.
     *
     * @param  array<string, string>  $properties
     */
    public function record(ActivityEvent $event, ?User $user, array $properties = []): Activity
    {
        return $this->activities()->create([
            'user_id'    => $user?->id,
            'event'      => $event,
            'properties' => $properties ?: null,
        ]);
    }

    /**
     * Addresses use the key, such as /projects/HAL-142. It is not a column: resolveRouteBinding() reads its number.
     */
    public function getRouteKeyName(): string
    {
        return 'key';
    }

    /**
     * Finds a project from its key, or only its number, among the ones the signed-in person can see.
     * Anyone else's project is not found, rather than forbidden, so its key says nothing about it.
     *
     * @param  mixed  $value
     * @param  string|null  $field
     */
    public function resolveRouteBinding($value, $field = null): ?self
    {
        return $this->bindingQuery($value)->first();
    }

    /**
     * The same, for routes that also open deleted projects, such as Restore.
     *
     * @param  mixed  $value
     * @param  string|null  $field
     */
    public function resolveSoftDeletableRouteBinding($value, $field = null): ?self
    {
        return $this->bindingQuery($value)->withTrashed()->first();
    }

    /**
     * Deleted projects past the days in config/projects.php. `php artisan model:prune` removes them.
     *
     * @return Builder<Project>
     */
    public function prunable(): Builder
    {
        return static::onlyTrashed()->where('deleted_at', '<=', now()->subDays((int) config('projects.keep_deleted_days')));
    }

    /**
     * Days left to restore it, from the deletion.
     */
    public function daysLeftToRestore(): int
    {
        $until = $this->deleted_at?->copy()->addDays((int) config('projects.keep_deleted_days'));

        return $until === null ? 0 : max(0, (int) ceil(now()->diffInDays($until, false)));
    }

    /**
     * The number the account's next project gets.
     */
    public static function nextNumber(int $ownerId): int
    {
        return (int) static::withTrashed()->where('owner_id', $ownerId)->max('number') + 1;
    }

    /**
     * The colour for a project number, going round the list in config/projects.php.
     */
    public static function colourFor(int $number): string
    {
        /** @var list<string> $colours */
        $colours = config('projects.colours');

        return $colours[($number - 1) % count($colours)];
    }

    /**
     * Where its files are kept on the disk.
     */
    public function filesFolder(): string
    {
        return "projects/{$this->getKey()}";
    }

    /**
     * Such as HAL-142: the prefix in config/projects.php and its number.
     *
     * @return Attribute<non-falsy-string, never>
     */
    protected function key(): Attribute
    {
        return Attribute::get(fn (): string => config('projects.prefix').'-'.$this->number);
    }

    /**
     * Numbers each new project after the account's last one, deleted ones included, so a key is never used twice.
     * A project made without a colour takes the next one in config/projects.php.
     */
    protected static function booted(): void
    {
        static::creating(function (Project $project): void {
            if ($project->getAttribute('number') === null) {
                $project->number = static::nextNumber($project->owner_id);
            }

            if ($project->getAttribute('colour') === null) {
                $project->colour = static::colourFor($project->number);
            }
        });

        // Remembers who deleted it, for the page that offers to restore it.
        static::softDeleted(function (Project $project): void {
            $project->forceFill(['deleted_by' => auth()->id()])->saveQuietly();
        });

        static::restored(function (Project $project): void {
            $project->forceFill(['deleted_by' => null])->saveQuietly();
        });

        // Its files go with it once it is gone for good. The database removes their rows.
        static::forceDeleted(function (Project $project): void {
            ProjectFile::disk()->deleteDirectory($project->filesFolder());
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status'       => ProjectStatus::class,
            'starts_on'    => 'date',
            'due_on'       => 'date',
            'completed_at' => 'datetime',
            'archived_at'  => 'datetime',
            'is_demo'      => 'boolean',
        ];
    }

    /**
     * @return Builder<Project>
     */
    private function bindingQuery(mixed $value): Builder
    {
        $user = auth()->user();
        $number = preg_match('/(\d+)$/', (string) $value, $match) === 1 ? (int) $match[1] : 0;

        return Project::query()
            ->when($user instanceof User, fn (Builder $query) => $query->visibleTo($user), fn (Builder $query) => $query->whereRaw('1 = 0'))
            ->where('number', $number);
    }
}
