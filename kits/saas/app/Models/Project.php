<?php

namespace App\Models;

use App\Enums\StatusColour;
use Carbon\CarbonInterface;
use App\Enums\ProjectStatus;
use Illuminate\Support\Carbon;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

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
 * @property bool $is_demo
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property int|null $milestones_count
 * @property int|null $completed_milestones_count
 * @property-read string $key
 */
#[Guarded(['id'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory, SoftDeletes;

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
     * Only the projects this person can see.
     *
     * @param  Builder<Project>  $query
     */
    public function scopeVisibleTo(Builder $query, User $user): void
    {
        $query->where('owner_id', $user->id);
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
     */
    protected static function booted(): void
    {
        static::creating(function (Project $project): void {
            if ($project->getAttribute('number') === null) {
                $project->number = (int) static::withTrashed()->where('owner_id', $project->owner_id)->max('number') + 1;
            }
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
            'is_demo'      => 'boolean',
        ];
    }
}
