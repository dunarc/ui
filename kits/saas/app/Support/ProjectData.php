<?php

namespace App\Support;

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Models\Milestone;
use App\Models\ProjectFile;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use Illuminate\Support\Number;

/**
 * Shapes projects for the pages: only the fields a page shows, with dates written in the person's own time zone.
 */
final class ProjectData
{
    public readonly CarbonImmutable $today;

    public function __construct(private User $user)
    {
        $this->today = CarbonImmutable::now($user->timezone ?: config('app.timezone'))
            ->startOfDay();
    }

    /**
     * A row of the list, a card on the board, or a card on a phone. Load the project withProgress() and with its owner.
     *
     * @return array<string, mixed>
     */
    public function row(Project $project): array
    {
        return [
            'id'       => $project->id,
            'key'      => $project->key,
            'name'     => $project->name,
            'area'     => $project->area,
            'colour'   => $project->colour,
            'status'   => $project->statusDisplay($this->today),
            'stage'    => $project->status->value,
            'owner'    => [
                'name'   => $project->owner->name,
                'avatar' => $project->owner->avatar_url,
            ],
            'due'      => $project->due_on?->format('M j'),
            'dueNote'  => $this->dueNote($project),
            'late'     => $project->isOverdue($this->today),
            'progress' => $project->progress(),
            'demo'     => $project->is_demo,
            'archived' => $project->archived_at !== null,
            // @kit teams
            // The people on it, for the Team column.
            'members' => $project->members->map(fn (User $member): array => [
                'name'   => $member->name,
                'avatar' => $member->avatar_url,
            ])->all(),
            // @end
        ];
    }

    /**
     * Everything the project's own page shows about it. Load it withProgress() and with its owner.
     *
     * @return array<string, mixed>
     */
    public function detail(Project $project): array
    {
        $created = $project->created_at?->setTimezone($this->today->getTimezone());

        return [
            ...$this->row($project),
            'description' => $project->description,
            // Markdown from the edit page, with any HTML in it dropped.
            'descriptionHtml' => $project->description ? Str::markdown($project->description, [
                'html_input'         => 'strip',
                'allow_unsafe_links' => false,
            ]) : null,
            'startsOn'        => $project->starts_on?->toDateString(),
            'dueOn'           => $project->due_on?->toDateString(),
            'startsLabel'     => $project->starts_on?->format('M j, Y'),
            'dueLabel'        => $project->due_on?->format('M j, Y'),
            'dueLong'         => $this->dueLong($project),
            'started'         => 'Started '.($project->starts_on ?? $created)?->format('M j').' by '.$project->owner->name,
            'milestones'      => [
                'done'  => (int) $project->completed_milestones_count,
                'total' => (int) $project->milestones_count,
            ],
            // Files, comments and events, for the delete dialog.
            'fileCount'       => $project->files()->count(),
            'events'          => (int) $project->activities_count,
            // How long it can be restored once deleted.
            'keepDays'        => (int) config('projects.keep_deleted_days'),
            'pinned'          => $project->pinnedBy()->whereKey($this->user->id)->exists(),
            'archivedAt'      => $project->archived_at?->setTimezone($this->today->getTimezone())
                ->format('M j'),
            // What the person reading can do, so the page offers only that.
            'can' => [
                'update' => $this->user->can('update', $project),
                'delete' => $this->user->can('delete', $project),
            ],
            // @kit teams
            'visibility'      => $project->visibility->value,
            'visibilityLabel' => $project->visibility->label(),
            'ownerId'         => $project->owner_id,
            'memberIds'       => $project->members()->pluck('users.id')->all(),
            'team'            => [
                'name' => $project->team->name,
                'slug' => $project->team->slug,
            ],
            // @end
        ];
    }

    /**
     * @return array{id: int|string, title: string, due: string|null, done: bool}
     */
    public function milestone(Milestone $milestone): array
    {
        return [
            'id'    => $milestone->id,
            'title' => $milestone->title,
            'due'   => $milestone->due_on?->format('M j'),
            'done'  => $milestone->completed_at !== null,
        ];
    }

    /**
     * An item for XActivityFeed. On the project's own page, `named` is false. Load the activity with its project,
     * user, comment and files.
     *
     * @return array<string, mixed>
     */
    public function activity(Activity $activity, bool $named = true): array
    {
        $comment = $activity->comment;
        // A comment by someone else that mentions the person reading stands out.
        $mentionsYou = $comment !== null
            && $comment->user_id !== $this->user->id
            && $comment->relationLoaded('mentioned')
            && $comment->mentioned->contains($this->user);

        return [
            'id'        => $activity->id,
            'actor'     => $activity->user ? [
                'name' => $activity->user->name,
                'src'  => $activity->user->avatar_url,
            ] : ['name' => 'Someone'],
            'action'    => $mentionsYou ?
                ($named ? "mentioned you in **{$activity->project->name}**" : 'mentioned you') :
                $activity->sentence($named),
            // Without the project's name, for the compact list on phones that names the project below.
            'short'     => $mentionsYou ? 'mentioned you' : $activity->sentence(false),
            'at'        => $activity->created_at->toIso8601String(),
            'you'       => $activity->user_id !== null && $activity->user_id === $this->user->id,
            'badge'     => $mentionsYou ? 'Mentions you' : null,
            'highlight' => $mentionsYou,
            'project'   => [
                'key'    => $activity->project->key,
                'name'   => $activity->project->name,
                'colour' => $activity->project->colour,
            ],
            'files'     => $activity->files->map(fn (ProjectFile $file): array => [
                'name' => $file->name,
                'href' => $this->fileUrl($file),
                'size' => Number::fileSize($file->size, 1),
            ])->all(),
            ...($comment ? [
                'comment'   => $comment->body,
                'edited'    => $comment->edited_at !== null,
                'commentId' => $comment->id,
                // The person who wrote it can edit and delete it.
                'mine' => $comment->user_id !== null && $comment->user_id === $this->user->id,
            ] : []),
        ];
    }

    /**
     * A file for the media library. Load it with its project, user and activity.
     *
     * @return array<string, mixed>
     */
    public function file(ProjectFile $file): array
    {
        return [
            'id'          => $file->id,
            'name'        => $file->name,
            'url'         => $this->fileUrl($file),
            'mime'        => $file->mime,
            'kind'        => $file->kind,
            'size'        => $file->size,
            'width'       => $file->width,
            'height'      => $file->height,
            'alt'         => $file->alt,
            'title'       => $file->title,
            'caption'     => $file->caption,
            'description' => $file->description,
            'createdAt'   => $file->created_at?->setTimezone($this->today->getTimezone())
                ->toIso8601String(),
            'uploadedBy'  => $file->user ? [
                'name'   => $file->user->name,
                'avatar' => $file->user->avatar_url,
            ] : null,
            'edited'      => $file->original_path !== null,
            'badge'       => $file->activity?->event === ActivityEvent::Commented ?
                'In a comment' :
                null,
        ];
    }

    /**
     * Where a file opens. The time it last changed keeps browsers from showing an old copy after an edit. Load the
     * file with its project.
     */
    public function fileUrl(ProjectFile $file): string
    {
        return route('projects.files.show', [$file->project, $file, 'v' => $file->updated_at?->getTimestamp()]);
    }

    /**
     * The last thing that happened, for the summary strip: "Marked the project at risk", by whom and when.
     *
     * @return array{text: string, who: string, at: string}|null
     */
    public function lastUpdate(?Activity $activity): ?array
    {
        if ($activity === null) {
            return null;
        }

        return [
            'text' => Str::ucfirst(str_replace('**', '', $activity->sentence(false))),
            'who'  => $activity->user ? Str::before($activity->user->name, ' ') : 'Someone',
            'at'   => $activity->created_at->toIso8601String(),
        ];
    }

    /**
     * The line under the due date in the list: "in 3 days", "Overdue by 1 day", "Finished Dec 11".
     */
    public function dueNote(Project $project): ?string
    {
        if ($project->status === ProjectStatus::Done) {
            return $project->completed_at ?
                'Finished '.$project->completed_at->setTimezone($this->today->getTimezone())->format('M j') :
                'Finished';
        }

        if ($project->status === ProjectStatus::Planned && $project->starts_on && $project->starts_on->toDateString() > $this->today->toDateString()) {
            return 'Starts '.$project->starts_on->format('M j');
        }

        if ($project->due_on === null) {
            return null;
        }

        $days = $this->daysUntil($project);

        return match (true) {
            $days < 0   => 'Overdue by '.abs($days).' '.Str::plural('day', abs($days)),
            $days === 0 => 'Due today',
            $days === 1 => 'Tomorrow',
            default     => "in {$days} days",
        };
    }

    /**
     * Under the due date in the summary strip: "Friday, in 3 days".
     */
    private function dueLong(Project $project): ?string
    {
        if ($project->due_on === null) {
            return null;
        }

        if ($project->status === ProjectStatus::Done) {
            return $this->dueNote($project);
        }

        $days = $this->daysUntil($project);
        $weekday = $project->due_on->format('l');

        return match (true) {
            $days < 0   => "{$weekday}, ".abs($days).' '.Str::plural('day', abs($days)).' ago',
            $days === 0 => 'Today',
            $days === 1 => 'Tomorrow',
            default     => "{$weekday}, in {$days} days",
        };
    }

    private function daysUntil(Project $project): int
    {
        return (int) $this->today->diffInDays(CarbonImmutable::parse((string) $project->due_on?->toDateString(), $this->today->getTimezone()), false);
    }
}
