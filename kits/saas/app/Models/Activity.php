<?php

namespace App\Models;

use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One line of a project's history: who did what, and when.
 *
 * @property int $project_id
 * @property int|null $user_id
 * @property int|null $comment_id
 * @property ActivityEvent $event
 * @property array<string, string>|null $properties
 * @property Carbon $created_at
 */
#[Guarded(['id'])]
class Activity extends Model
{
    /**
     * Activity is written once and never changed.
     */
    public const UPDATED_AT = null;

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Who did it.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The comment, for a "commented" line.
     *
     * @return BelongsTo<Comment, $this>
     */
    public function comment(): BelongsTo
    {
        return $this->belongsTo(Comment::class);
    }

    /**
     * Files added at once, or shared in a comment.
     *
     * @return HasMany<ProjectFile, $this>
     */
    public function files(): HasMany
    {
        return $this->hasMany(ProjectFile::class)->oldest('id');
    }

    /**
     * What happened, after the person's name, with names in **bold** for XActivityFeed. On the project's own
     * page the project is "the project", since its name is in the heading.
     */
    public function sentence(bool $named = true): string
    {
        $project = $named ? '**'.$this->project->name.'**' : 'the project';
        $milestone = '**'.($this->properties['milestone'] ?? 'a milestone').'**';
        $files = $this->event === ActivityEvent::FilesAdded ? $this->files->count() : 0;
        $added = $files === 1 ? 'added a file' : "added {$files} files";

        return match ($this->event) {
            ActivityEvent::Created            => "created {$project}",
            ActivityEvent::Imported           => "imported {$project} from a CSV file",
            ActivityEvent::Completed          => "completed {$project}",
            ActivityEvent::MilestoneCompleted => $named ?
                "finished {$milestone} in {$project}" :
                "finished {$milestone}",
            ActivityEvent::MilestoneAdded     => $named ?
                "added {$milestone} to {$project}" :
                "added the milestone {$milestone}",
            ActivityEvent::StatusChanged      => "marked {$project} ".mb_strtolower(
                ProjectStatus::tryFrom($this->properties['to'] ?? '')?->label() ?? 'changed'
            ),
            ActivityEvent::Updated    => 'changed '.($this->properties['changes'] ?? 'the details').' of '.$project,
            ActivityEvent::Archived   => "archived {$project}",
            ActivityEvent::Unarchived => "brought {$project} back from the archive",
            ActivityEvent::Restored   => "restored {$project}",
            ActivityEvent::Commented  => $named ? "commented on {$project}" : 'commented',
            ActivityEvent::FilesAdded => $named ? "{$added} to {$project}" : $added,
            // @kit teams
            ActivityEvent::Moved => "moved {$project} from **".($this->properties['from'] ?? 'another team').'** to **'.($this->properties['to'] ?? 'this team').'**',
            // @end
        };
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'event'      => ActivityEvent::class,
            'properties' => 'array',
            'created_at' => 'datetime',
        ];
    }
}
