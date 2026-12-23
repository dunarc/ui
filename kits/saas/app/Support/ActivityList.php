<?php

namespace App\Support;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use App\Models\Activity;
use App\Models\ProjectFile;
use Carbon\CarbonImmutable;
use App\Enums\ActivityEvent;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * The history on the Activity page, across every project, and on a project's Activity tab: filtered by kind and
 * by who it concerns, a page at a time, with the counts beside it.
 */
final class ActivityList
{
    /**
     * Kinds of line, as the segments and the Type filter name them.
     */
    public const array TYPES = [
        'comments' => 'Comments',
        'changes'  => 'Changes',
        'files'    => 'Files',
    ];

    /**
     * How far back the When filter looks, in days.
     */
    public const array PERIODS = [
        7  => 'Last 7 days',
        30 => 'Last 30 days',
        90 => 'Last 90 days',
    ];

    /**
     * How many lines show at first, and how many more each "Show older activity" adds.
     */
    public const int PER_PAGE = 20;

    /**
     * The most lines one page shows, however far back someone goes.
     */
    public const int MOST = 500;

    public function __construct(private User $user, private ?Project $project = null) {}

    /**
     * Every line this person can see: one project's, or those of all their projects that are not archived.
     *
     * @return Builder<Activity>
     */
    public function query(): Builder
    {
        $query = Activity::query()->when(
            $this->project,
            fn (Builder $query, Project $project) => $query->whereBelongsTo($project),
            fn (Builder $query) => $query->whereHas('project', fn (Builder $projects) => $projects->visibleTo($this->user)
                ->notArchived()),
        );
        // @kit billing
        // The plan keeps activity for so many days, such as 7 on Starter.
        $query->when(Limits::historyStart($this->user), fn (Builder $query, CarbonImmutable $start) => $query->where('created_at', '>=', $start));
        // @end

        return $query;
    }

    /**
     * The newest lines with the filters in the request: view, type, when, project, person and sort. "Show older
     * activity" asks for more with `shown`, so a comment posted meanwhile, which comes back to the same address, never
     * repeats a line.
     *
     * @return LengthAwarePaginator<int, Activity>
     */
    public function page(Request $request): LengthAwarePaginator
    {
        $types = array_values(array_intersect((array) $request->input('type', []), array_keys(self::TYPES)));
        $days = array_key_exists($request->string('when')->toString(), self::PERIODS) ?
            $request->integer('when') :
            null;
        $projects = array_filter((array) $request->input('project', []), is_string(...));
        $people = array_filter((array) $request->input('person', []), fn ($id): bool => is_string($id) || is_int($id));

        return $this->view($this->query(), $request->string('view')->toString())
            ->when($types !== [], fn (Builder $query) => $query->where(function (Builder $query) use ($types): void {
                foreach ($types as $type) {
                    $query->orWhere(fn (Builder $query) => $this->ofType($query, $type));
                }
            }))
            ->when($days, fn (Builder $query, int $days) => $query->where('created_at', '>=', now()->subDays($days)))
            ->when($projects !== [], fn (Builder $query) => $query->whereHas('project', fn (Builder $query) => $query->whereIn('number', array_map(
                fn (string $key): int => (int) substr($key, strrpos($key, '-') + 1),
                $projects,
            ))))
            ->when($people !== [], fn (Builder $query) => $query->whereIn('user_id', $people))
            ->with(['project', 'user', 'comment.mentioned', 'files.project'])
            ->orderBy('created_at', $request->string('sort')->toString() === 'oldest' ? 'asc' : 'desc')
            ->orderBy('id', $request->string('sort')->toString() === 'oldest' ? 'asc' : 'desc')
            ->paginate($this->shown($request), page: 1)
            ->withQueryString();
    }

    /**
     * How many lines of each kind there are, for the segments.
     *
     * @return array{all: int, comments: int, changes: int, files: int}
     */
    public function counts(): array
    {
        return [
            'all'      => $this->query()->count(),
            'comments' => $this->ofType($this->query(), 'comments')->count(),
            'changes'  => $this->ofType($this->query(), 'changes')->count(),
            'files'    => $this->ofType($this->query(), 'files')->count(),
        ];
    }

    /**
     * How many lines each view has: everything, mentions of this person by others, and their own.
     *
     * @return array{everything: int, mentions: int, mine: int}
     */
    public function views(): array
    {
        return [
            'everything' => $this->query()->count(),
            'mentions'   => $this->view($this->query(), 'mentions')->count(),
            'mine'       => $this->view($this->query(), 'mine')->count(),
        ];
    }

    /**
     * The last seven days in four numbers. A project counts milestones done; the Activity page counts projects done.
     *
     * @return array{comments: int, changes: int, files: int, done: int}
     */
    public function week(): array
    {
        $since = now()->subDays(7);
        $recent = fn (): Builder => $this->query()->where('created_at', '>=', $since);
        $projects = $this->project ?
            [$this->project->id] :
            Project::query()->visibleTo($this->user)->notArchived()->select('id');
        $done = $this->project ? ActivityEvent::MilestoneCompleted : ActivityEvent::Completed;

        return [
            'comments' => $this->ofType($recent(), 'comments')->count(),
            'changes'  => $this->ofType($recent(), 'changes')->count(),
            'files'    => ProjectFile::query()
                ->whereIn('project_id', $projects)
                ->where('created_at', '>=', $since)
                ->count(),
            'done'     => $recent()->where('event', $done)->count(),
        ];
    }

    /**
     * Who took part in a project, busiest first.
     *
     * @return list<array{id: int|string, name: string, avatar: string|null, count: int, you: bool}>
     */
    public function people(): array
    {
        $people = $this->query()
            ->whereNotNull('user_id')
            ->selectRaw('user_id, count(*) as aggregate')
            ->groupBy('user_id')
            ->orderByDesc('aggregate')
            ->limit(6)
            ->with('user')
            ->get()
            ->filter(fn (Activity $line): bool => $line->user !== null)
            ->map(fn (Activity $line): array => [
                'id'     => $line->user->id,
                'name'   => $line->user->name,
                'avatar' => $line->user->avatar_url,
                'count'  => (int) $line->getAttribute('aggregate'),
                'you'    => $line->user->is($this->user),
            ])
            ->all();

        return array_values($people);
    }

    /**
     * The projects with the most lines this week.
     *
     * @return list<array{key: string, name: string, colour: string, count: int}>
     */
    public function busiest(): array
    {
        $projects = $this->query()
            ->where('created_at', '>=', now()->subDays(7))
            ->selectRaw('project_id, count(*) as aggregate')
            ->groupBy('project_id')
            ->orderByDesc('aggregate')
            ->limit(4)
            ->with('project')
            ->get()
            ->map(fn (Activity $line): array => [
                'key'    => $line->project->key,
                'name'   => $line->project->name,
                'colour' => $line->project->colour,
                'count'  => (int) $line->getAttribute('aggregate'),
            ])
            ->all();

        return array_values($projects);
    }

    /**
     * How many lines to show: twenty, then twenty more each time, up to the most.
     */
    public function shown(Request $request): int
    {
        $shown = $request->integer('shown', self::PER_PAGE);

        return min(max(self::PER_PAGE, $shown - $shown % self::PER_PAGE), self::MOST);
    }

    /**
     * @param  Builder<Activity>  $query
     * @return Builder<Activity>
     */
    private function view(Builder $query, string $view): Builder
    {
        return match ($view) {
            // Comments by others that mention this person.
            'mentions' => $query->where('event', ActivityEvent::Commented)
                ->whereHas('comment', fn (Builder $comment) => $comment
                    ->where('user_id', '!=', $this->user->id)
                    ->whereHas('mentioned', fn (Builder $people) => $people->whereKey($this->user->id))),
            'mine'  => $query->where('user_id', $this->user->id),
            default => $query,
        };
    }

    /**
     * Comments, files added on their own or in a comment, and every other change.
     *
     * @param  Builder<Activity>  $query
     * @return Builder<Activity>
     */
    private function ofType(Builder $query, string $type): Builder
    {
        return match ($type) {
            'comments' => $query->where('event', ActivityEvent::Commented),
            'files'    => $query->where(fn (Builder $query) => $query->where('event', ActivityEvent::FilesAdded)
                ->orWhereHas('files')),
            default    => $query->whereNotIn('event', [ActivityEvent::Commented, ActivityEvent::FilesAdded]),
        };
    }
}
