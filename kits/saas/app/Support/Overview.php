<?php

namespace App\Support;

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use App\Models\Milestone;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Enums\ProjectStatus;
use App\Models\AccessRequest;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Builder;

/**
 * Everything the overview shows, worked out from the account's projects and their activity, in the person's
 * own time zone. Each figure is counted from real rows: there are no fixed numbers here.
 */
final class Overview
{
    private CarbonImmutable $now;

    private CarbonImmutable $today;

    /**
     * Every project's dates, read once, light enough to count in PHP.
     *
     * @var Collection<int, array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}>
     */
    private Collection $dates;

    // @kit dashboard-layout:floating
    /**
     * @param  int  $week  which week "Due dates" shows: 0 is this one, 1 the next, -1 the one before
     */
    public function __construct(private User $user, private int $week = 0)
    {
        // @else
        // + public function __construct(private User $user)
        // + {
        // @end
        $this->now = CarbonImmutable::now($user->timezone ?: config('app.timezone'));
        $this->today = $this->now->startOfDay();
    }

    /**
     * What a new account still has to do.
     *
     * @return list<array{key: string, title: string, note: string, done: bool}>
     */
    private function setup(): array
    {
        $joined = $this->user->created_at?->setTimezone($this->now->getTimezone())->format('j F');

        $steps = [
            [
                'key'   => 'account',
                'title' => 'Create your account',
                'note'  => $joined ? "Done on {$joined}." : 'Done.',
                'done'  => true,
            ],
            [
                'key'   => 'project',
                'title' => 'Start your first project',
                'note'  => 'Give it a name, an owner and a due date.',
                'done'  => false,
            ],
        ];

        // @kit teams
        $team = $this->user->currentTeamOrFail();

        if ($this->user->runs($team)) {
            $steps[] = [
                'key'   => 'invite',
                'title' => 'Invite your team',
                'note'  => "They get an email with a link to join {$team->name}.",
                'done'  => $team->members()->count() > 1,
            ];
        }

        // @end
        $steps[] = [
            'key'   => 'photo',
            'title' => 'Add your photo',
            'note'  => 'It shows next to your name, so people know who did what.',
            'done'  => $this->user->avatar_path !== null,
        ];

        return $steps;
    }

    /**
     * The page's props. A new account gets the set-up steps in place of the figures.
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $this->dates = $this->projects()
            ->get(['status', 'created_at', 'starts_on', 'due_on', 'completed_at'])
            ->map(fn (Project $project): array => [
                'status'    => $project->status,
                'created'   => $this->day($project->created_at) ?? $this->today->toDateString(),
                'starts'    => $project->starts_on?->toDateString(),
                'due'       => $project->due_on?->toDateString(),
                'completed' => $this->day($project->completed_at),
            ]);

        $hasProjects = $this->dates->isNotEmpty();
        $figures = $this->figures($hasProjects);
        // @kit dashboard-layout:floating
        $figures = $this->withShares($figures, $hasProjects);
        // @end

        return [
            'date'        => $this->now->format('l j F'),
            'greeting'    => 'Good '.$this->partOfDay().', '.Str::before($this->user->name, ' '),
            'hasProjects' => $hasProjects,
            'setup'       => $hasProjects ? null : $this->setup(),
            'counts'      => [
                'overdue'     => $this->open()
                    ->filter(fn (array $p): bool => $this->within($p['due'], null, $this->today->subDay()->toDateString()))
                    ->count(),
                'dueThisWeek' => $this->dueThisWeek()->count(),
            ],
            'figures'    => $figures,
            'throughput' => $hasProjects ? $this->throughput() : null,
            'waiting'    => $this->waiting(),
            'recent'     => $hasProjects ? $this->recent() : null,
            'activity'   => $hasProjects ? $this->activity() : null,
            // @kit dashboard-layout:floating
            'next'       => $hasProjects ? $this->next() : null,
            'progress'   => $hasProjects ? $this->progress() : null,
            'due'        => $this->due(),
            // @end
        ];
    }

    /**
     * @return Builder<Project>
     */
    private function projects(): Builder
    {
        return Project::query()->visibleTo($this->user)->notArchived();
    }

    private function partOfDay(): string
    {
        return match (true) {
            $this->now->hour < 12 => 'morning',
            $this->now->hour < 18 => 'afternoon',
            default               => 'evening',
        };
    }

    /**
     * The four tiles. A new account gets them empty, so it can see what will fill in.
     *
     * @return list<array{key: string, label: string, value: int|null, unit: string, delta: string|null, tone: string, note: string|null, bars: array<int, int>}>
     */
    private function figures(bool $hasProjects): array
    {
        $tile = fn (string $key, string $label, string $unit = ''): array => [
            'key'   => $key,
            'label' => $label,
            'value' => null,
            'unit'  => $unit,
            'delta' => null,
            'tone'  => 'flat',
            'note'  => null,
            'bars'  => [],
        ];

        $weeks = $this->buckets('weeks');

        if (! $hasProjects) {
            $last = $tile('onTime', 'On time', '%');
            // @kit teams
            $last = $this->membersTile($weeks);
            // @end

            return [$tile('active', 'Active projects'), $tile('due', 'Due this week'), $tile('completed', 'Completed'), $last];
        }

        $today = $this->today->toDateString();

        $startedThisMonth = $this->dates->filter(fn (array $p): bool => $p['created'] >= $this->today->startOfMonth()->toDateString())
            ->count();
        $due = $this->dueThisWeek();
        $atRisk = $due->where('status', ProjectStatus::AtRisk)->count();
        $completed = $this->completedBetween($this->today->subDays(29), $this->today)->count();
        $before = $this->completedBetween($this->today->subDays(59), $this->today->subDays(30))
            ->count();
        $finished = $this->completedBetween($this->today->subDays(89), $this->today);
        $late = $finished->filter(fn (array $p): bool => ! $this->onTime($p))
            ->count();
        $last = [
            ...$tile('onTime', 'On time', '%'),
            'value' => $finished->isEmpty() ?
                null :
                (int) round(($finished->count() - $late) / $finished->count() * 100),
            'delta' => $late > 0 ? "{$late} late" : 'none late',
            'tone'  => $late > 0 ? 'warn' : 'up',
            'note'  => $finished->isEmpty() ?
                'nothing finished yet' :
                "of {$finished->count()} finished",
            'bars'  => $weeks->map(function (array $week): int {
                $done = $this->completedBetween($this->date($week['start']), $this->date($week['end']));

                return $done->isEmpty() ?
                    0 :
                    (int) round($done->filter(fn (array $p): bool => $this->onTime($p))->count() / $done->count() * 100);
            })
                ->values()
                ->all(),
        ];
        // @kit teams
        // With teams, the last tile counts the people in the team instead.
        $last = $this->membersTile($weeks);
        // @end

        return [
            [
                ...$tile('active', 'Active projects'),
                'value' => $this->open()->count(),
                'delta' => '+'.$startedThisMonth,
                'tone'  => $startedThisMonth > 0 ? 'up' : 'flat',
                'note'  => 'this month',
                // How many were open at the end of each week.
                'bars' => $weeks->map(fn (array $week): int => $this->dates->filter(fn (array $p): bool => $p['created'] <= $week['end']
                    && ! $this->within($p['completed'], null, $week['end']))->count())
                    ->values()
                    ->all(),
            ],
            [
                ...$tile('due', 'Due this week'),
                'value' => $due->count(),
                // @kit dashboard-layout:sidebar
                'delta' => $atRisk > 0 ? "{$atRisk} at risk" : 'none at risk',
                // @else
                // + 'delta' => "{$atRisk} at risk",
                // @end
                'tone'  => $atRisk > 0 ? 'warn' : 'flat',
                'note'  => 'by Sunday',
                'bars'  => $weeks->map(fn (array $week): int => $this->dates->filter(fn (array $p): bool => $this->within($p['due'], $week['start'], $week['end']))->count())
                    ->values()
                    ->all(),
            ],
            [
                ...$tile('completed', 'Completed'),
                'value' => $completed,
                'delta' => $this->change($completed, $before) ?? '+'.$completed,
                'tone'  => $completed > $before ? 'up' : ($completed < $before ? 'down' : 'flat'),
                'note'  => 'last 30 days',
                'bars'  => $weeks->map(fn (array $week): int => $this->completedBetween($this->date($week['start']), $this->date($week['end']))->count())
                    ->values()
                    ->all(),
            ],
            $last,
        ];
    }
    // @kit teams

    /**
     * The people in the team, with how many joined this month, and how many there were at the end of each week.
     *
     * @param  Collection<int, array{start: string, end: string, label: string}>  $weeks
     * @return array{key: string, label: string, value: int|null, unit: string, delta: string|null, tone: string, note: string|null, bars: array<int, int>}
     */
    private function membersTile(Collection $weeks): array
    {
        $team = $this->user->currentTeamOrFail();
        $joined = DB::table('team_user')
            ->where('team_id', $team->getKey())
            ->pluck('created_at')
            ->map(fn (mixed $at): string => $this->day(CarbonImmutable::parse((string) $at)) ?? $this->today->toDateString());
        $thisMonth = $joined->filter(fn (string $day): bool => $day >= $this->today->startOfMonth()->toDateString())
            ->count();

        return [
            'key'   => 'members',
            'label' => 'Members',
            'value' => $joined->count(),
            'unit'  => '',
            'delta' => '+'.$thisMonth,
            'tone'  => $thisMonth > 0 ? 'up' : 'flat',
            'note'  => 'in '.$this->today->format('F'),
            'bars'  => $weeks->map(fn (array $week): int => $joined->filter(fn (string $day): bool => $day <= $week['end'])->count())
                ->values()
                ->all(),
        ];
    }

    /**
     * People who asked to join projects this person can answer for, as one item in "Waiting on you".
     *
     * @return list<array<string, mixed>>
     */
    private function requests(): array
    {
        $requests = AccessRequest::query()
            ->with(['project', 'user'])
            ->whereHas('project', fn (Builder $query) => $query->visibleTo($this->user))
            ->oldest()
            ->get()
            ->filter(fn (AccessRequest $request): bool => $this->user->can('update', $request->project))
            ->values();

        if ($requests->isEmpty()) {
            return [];
        }

        $first = $requests->first();
        $count = $requests->count();
        $asked = $first->created_at?->setTimezone($this->now->getTimezone());

        return [[
            'id'      => 'requests',
            'key'     => $first->project->key,
            'title'   => $count === 1 ?
                "{$first->user->name} asked to join {$first->project->name}" :
                (['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][$count - 2] ?? $count).' people asked to join',
            'meta'    => ($count === 1 ? $first->project->key : 'Projects').' · asked '.($asked?->isToday() ? 'today' : ($asked?->isYesterday() ? 'yesterday' : $asked?->format('M j'))),
            'badge'   => 'today',
            'urgency' => 52,
            'kind'    => 'request',
            'href'    => route('projects.members', ['project' => $first->project->key]),
            // @kit dashboard-layout:floating
            // One request can be answered from the overview.
            'request' => $count === 1 ? [
                'id'     => $first->id,
                'name'   => $first->user->name,
                'avatar' => $first->user->avatar_url,
            ] : null,
            // @end
        ]];
    }
    // @end

    /**
     * Projects started and completed over days, weeks and months, with a few figures for each.
     *
     * @return array<string, mixed>
     */
    private function throughput(): array
    {
        $periods = [];

        $units = [
            'days'   => 'day',
            'weeks'  => 'week',
            'months' => 'month',
        ];

        foreach ($units as $period => $unit) {
            $buckets = $this->buckets($period);
            $points = $buckets->map(fn (array $bucket): array => [
                'label'     => $bucket['label'],
                'started'   => $this->startedBetween($bucket['start'], $bucket['end'])->count(),
                'completed' => $this->completedBetween($this->date($bucket['start']), $this->date($bucket['end']))
                    ->count(),
            ]);

            $started = (int) $points->sum('started');
            $first = $this->date($buckets->first()['start'] ?? $this->today->toDateString());
            $span = (int) $first->diffInDays($this->today) + 1;
            $before = $this->startedBetween($first->subDays($span)->toDateString(), $first->subDay()->toDateString())
                ->count();
            $best = $points->sortByDesc('started')->first();

            $periods[$period] = [
                'unit'    => $unit,
                'span'    => $buckets->count(),
                'points'  => $points->values()->all(),
                'started' => $started,
                'change'  => $this->change($started, $before),
                'average' => round($started / max(1, $buckets->count()), 1),
                'best'    => [
                    'value' => $best['started'] ?? 0,
                    'label' => $best['label'] ?? '',
                ],
            ];
        }

        $finished = $this->completedBetween($this->today->subWeeks(12), $this->today);
        $lengths = $finished->filter(fn (array $p): bool => $p['starts'] !== null)
            ->map(fn (array $p): float => $this->date($p['starts'])->diffInDays($this->date((string) $p['completed'])));

        return [
            ...$periods,
            'onTime'        => $finished->isEmpty() ?
                null :
                (int) round($finished->filter(fn (array $p): bool => $this->onTime($p))->count() / $finished->count() * 100),
            'averageLength' => $lengths->isEmpty() ? null : (int) round((float) $lengths->avg()),
        ];
    }

    /**
     * Open projects that are late or due within a week, most urgent first.
     *
     * @return array<int, array<string, mixed>>
     */
    private function waiting(): array
    {
        $soon = $this->today->addDays(7)->toDateString();

        $projects = $this->projects()
            ->withProgress()
            ->where('status', '!=', ProjectStatus::Done)
            ->whereNotNull('due_on')
            ->whereDate('due_on', '<=', $soon)
            ->orderBy('due_on')
            ->limit(5)
            ->get()
            ->map(function (Project $project): array {
                $days = (int) $this->today->diffInDays($this->date((string) $project->due_on?->toDateString()), false);
                $left = (int) $project->milestones_count - (int) $project->completed_milestones_count;

                [$title, $badge, $urgency] = match (true) {
                    $days < 0   => [$project->name.' is '.($days === -1 ? 'a day' : abs($days).' days').' late', 'overdue', 100],
                    $days === 0 => [$project->name.' is due today', 'today', 75],
                    $days === 1 => [$project->name.' is due tomorrow', 'later', 55],
                    default     => [$project->name.' is due '.$this->today->addDays($days)->format('l'), 'later', max(12, 55 - $days * 6)],
                };

                return [
                    'id'      => $project->id,
                    'key'     => $project->key,
                    'title'   => $title,
                    'meta'    => $project->key.' · '.($left > 0 ? $left.' '.($left === 1 ? 'milestone' : 'milestones').' left' : $project->progress().'% done'),
                    'badge'   => $badge,
                    'urgency' => $urgency,
                ];
            })
            ->values()
            ->all();
        // @kit teams
        $projects = [...$this->requests(), ...$projects];
        // @end

        return $projects;
    }

    /**
     * The projects changed most lately.
     *
     * @return array{recentOnly: bool, rows: array<int, array<string, mixed>>}
     */
    private function recent(): array
    {
        $query = fn (): Builder => $this->projects()
            ->withProgress()
            ->with('owner')
            ->latest('updated_at')
            ->limit(5);
        $rows = $query()->where('updated_at', '>=', $this->now->subDays(7))->get();
        $recentOnly = $rows->isNotEmpty();

        return [
            'recentOnly' => $recentOnly,
            'rows'       => ($recentOnly ? $rows : $query()->get())->map(fn (Project $project): array => [
                'id'       => $project->id,
                'key'      => $project->key,
                'name'     => $project->name,
                'colour'   => $project->colour,
                'status'   => $project->statusDisplay($this->today),
                'owner'    => [
                    'name'   => $project->owner->name,
                    'avatar' => $project->owner->avatar_url,
                ],
                'due'      => $project->due_on?->format('M j'),
                // @kit dashboard-layout:floating
                'dueDay'   => $this->dueDay($project),
                // @end
                'late'     => $project->isOverdue($this->today),
                'progress' => $project->progress(),
                'demo'     => $project->is_demo,
            ])->values()->all(),
        ];
    }

    /**
     * What happened since yesterday, or the latest few things when it has been quiet.
     *
     * @return array{sinceYesterday: bool, items: array<int, array<string, mixed>>}
     */
    private function activity(): array
    {
        $query = fn (): Builder => Activity::query()
            ->whereHas('project', fn (Builder $projects) => $projects->visibleTo($this->user)->notArchived())
            ->with(['project', 'user', 'comment', 'files.project'])
            ->latest('created_at')
            ->latest('id')
            ->limit(6);

        $data = new ProjectData($this->user);
        $items = $query()->where('created_at', '>=', $this->today->subDay())->get();
        $sinceYesterday = $items->isNotEmpty();

        return [
            'sinceYesterday' => $sinceYesterday,
            'items'          => ($sinceYesterday ? $items : $query()->get())->map(fn (Activity $activity): array => $data->activity($activity))->values()->all(),
        ];
    }

    // @kit dashboard-layout:floating
    /**
     * Gives each tile its bar: the figure as a share of a whole, from 0 to 100, and what that whole is.
     *
     * @param  list<array{key: string, label: string, value: int|null, unit: string, delta: string|null, tone: string, note: string|null, bars: array<int, int>}>  $figures
     * @return list<array<string, mixed>>
     */
    private function withShares(array $figures, bool $hasProjects): array
    {
        $total = $this->dates->count();
        $open = $this->open()->count();
        $share = fn (int $part, int $whole): int => $whole === 0 ? 0 : min(100, (int) round($part / $whole * 100));

        return array_map(function (array $figure) use ($hasProjects, $total, $open, $share): array {
            $value = (int) $figure['value'];

            [$about, $part] = match ($figure['key']) {
                'active'    => [$hasProjects ? 'of '.$total.' '.Str::plural('project', $total) : 'none yet', $share($value, $total)],
                'due'       => ['by Sunday', $share($value, $open)],
                'completed' => ['in the last 30 days', $share($value, $total)],
                // @kit teams
                'members'   => $this->membersShare($value),
                // @end
                default     => [$figure['note'] ?? 'of what you finish', $value],
            };

            return [
                ...$figure,
                'about' => $about,
                'share' => $part,
            ];
        }, $figures);
    }

    // @kit teams
    /**
     * The people in the team beside the invites still open. The bar is full once there is no room for more.
     *
     * @return array{string, int}
     */
    private function membersShare(int $members): array
    {
        $team = $this->user->currentTeamOrFail();
        $invites = $team->invitations()->where('expires_at', '>', now())->count();
        $taken = $members;
        $room = $members + $invites;
        // @kit billing
        // On a plan with a limit, the bar is the seats taken.
        $seats = TeamData::seats($team);
        $taken = $seats['taken'] ?? $taken;
        $room = $seats['limit'] ?? $room;
        // @end

        return [
            match (true) {
                $invites > 0   => 'and '.$invites.' '.Str::plural('invite', $invites),
                $members === 1 => 'just you',
                default        => 'in the team',
            },
            min(100, (int) round($taken / max(1, $room) * 100)),
        ];
    }

    // @end
    /**
     * The open project with the nearest due date, the person's own before anyone else's.
     *
     * @return array<string, mixed>|null
     */
    private function next(): ?array
    {
        $project = $this->projects()
            ->withProgress()
            ->with('owner')
            ->where('status', '!=', ProjectStatus::Done)
            ->whereNotNull('due_on')
            ->orderByRaw('case when owner_id = ? then 0 else 1 end', [$this->user->id])
            ->orderByRaw('case when due_on >= ? then 0 else 1 end', [$this->today->toDateString()])
            ->orderBy('due_on')
            ->first();

        if ($project === null) {
            return null;
        }

        $days = $this->daysLeft($project);
        $people = $project->owner()->get();
        // @kit teams
        $people = $people->concat($project->members)->unique('id');
        // @end

        return [
            'key'        => $project->key,
            'name'       => $project->name,
            'colour'     => $project->colour,
            'status'     => $project->statusDisplay($this->today),
            'lead'       => $project->owner->is($this->user) ? 'you' : $project->owner->name,
            'due'        => $project->due_on?->format('D j M'),
            'days'       => $days,
            'milestones' => $this->milestonesOf($project),
            'progress'   => $project->progress(),
            'milestone'  => $project->milestones()->whereNull('completed_at')->value('title'),
            'people'     => $people->map(fn (User $person): array => [
                'name' => $person->name,
                'src'  => $person->avatar_url,
            ])->values()->all(),
            'canUpdate'  => $this->user->can('update', $project),
        ];
    }

    /**
     * The open projects that are due first, and how far everything is, for "Project progress".
     *
     * @return array{rows: array<int, array<string, mixed>>, whole: array{done: int, total: int, unit: string}}
     */
    private function progress(): array
    {
        $rows = $this->projects()
            ->withProgress()
            ->where('status', '!=', ProjectStatus::Done)
            ->orderByRaw('case when due_on is null then 1 else 0 end')
            ->orderBy('due_on')
            ->limit(5)
            ->get();
        $milestones = Milestone::query()
            ->whereHas('project', fn (Builder $projects) => $projects->visibleTo($this->user)->notArchived());
        $total = $milestones->count();

        return [
            'rows'  => $rows->map(fn (Project $project): array => [
                'key'        => $project->key,
                'name'       => $project->name,
                'milestones' => $this->milestonesOf($project),
                'progress'   => $project->progress(),
                'due'        => $this->dueDay($project),
                'urgency'    => $this->urgency($project),
            ])->values()->all(),
            // Projects count in place of milestones while no project has any.
            'whole' => $total === 0 ?
                [
                    'done'  => $this->dates->count() - $this->open()->count(),
                    'total' => $this->dates->count(),
                    'unit'  => 'Projects',
                ] :
                [
                    'done'  => $milestones->whereNotNull('completed_at')->count(),
                    'total' => $total,
                    'unit'  => 'Milestones',
                ],
        ];
    }

    /**
     * Seven days from yesterday, or from a week further on, with the open projects due in them. This week starts
     * with the late ones.
     *
     * @return array{week: int, month: string, days: array<int, array<string, mixed>>, projects: array<int, array<string, mixed>>}
     */
    private function due(): array
    {
        $from = $this->today->subDay()->addWeeks($this->week);
        $to = $from->addDays(6);

        $projects = $this->projects()
            ->withProgress()
            ->with('owner')
            ->where('status', '!=', ProjectStatus::Done)
            ->whereDate('due_on', '<=', $to->toDateString())
            ->when($this->week !== 0, fn (Builder $query) => $query->whereDate('due_on', '>=', $from->toDateString()))
            ->orderBy('due_on')
            ->limit(50)
            ->get();
        $perDay = $projects->countBy(fn (Project $project): string => (string) $project->due_on?->toDateString());

        return [
            'week'     => $this->week,
            'month'    => $from->isSameMonth($to) ? $from->format('F Y') : $from->format('M').' – '.$to->format('M Y'),
            'days'     => collect(range(0, 6))
                ->map(fn (int $day): CarbonImmutable => $from->addDays($day))
                ->map(fn (CarbonImmutable $day): array => [
                    'date'    => $day->toDateString(),
                    'weekday' => $day->format('D'),
                    'day'     => $day->day,
                    'long'    => $day->format('D j F'),
                    'today'   => $day->isSameDay($this->today),
                    'count'   => $perDay->get($day->toDateString(), 0),
                ])
                ->all(),
            'projects' => $projects->map(fn (Project $project): array => [
                'key'     => $project->key,
                'name'    => $project->name,
                'colour'  => $project->colour,
                'date'    => $project->due_on?->toDateString(),
                'due'     => $this->dueDay($project),
                'left'    => $this->milestonesOf($project)['total'] - $this->milestonesOf($project)['done'],
                'lead'    => Str::before($project->owner->name, ' '),
                'urgency' => $this->urgency($project),
            ])->values()->all(),
        ];
    }

    /**
     * @return array{done: int, total: int}
     */
    private function milestonesOf(Project $project): array
    {
        return [
            'done'  => (int) $project->completed_milestones_count,
            'total' => (int) $project->milestones_count,
        ];
    }

    /**
     * Such as "Today" or "Mon 28 Dec".
     */
    private function dueDay(Project $project): ?string
    {
        return $project->due_on !== null && $this->daysLeft($project) === 0 ? 'Today' : $project->due_on?->format('D j M');
    }

    /**
     * Days until it is due. Below zero once it is late.
     */
    private function daysLeft(Project $project): int
    {
        return (int) $this->today->diffInDays($this->date((string) $project->due_on?->toDateString()), false);
    }

    private function urgency(Project $project): string
    {
        return match (true) {
            $project->due_on === null       => 'later',
            $this->daysLeft($project) < 0   => 'overdue',
            $this->daysLeft($project) === 0 => 'today',
            default                         => 'later',
        };
    }

    // @end
    /**
     * @return Collection<int, array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}>
     */
    private function open(): Collection
    {
        return $this->dates->reject(fn (array $p): bool => $this->isDone($p));
    }

    /**
     * Open projects due from today to Sunday.
     *
     * @return Collection<int, array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}>
     */
    private function dueThisWeek(): Collection
    {
        $sunday = $this->today->endOfWeek(CarbonInterface::SUNDAY)->toDateString();

        return $this->open()
            ->filter(fn (array $p): bool => $this->within($p['due'], $this->today->toDateString(), $sunday));
    }

    /**
     * @return Collection<int, array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}>
     */
    private function completedBetween(CarbonImmutable $from, CarbonImmutable $to): Collection
    {
        return $this->dates->filter(fn (array $p): bool => $this->within($p['completed'], $from->toDateString(), $to->toDateString()));
    }

    /**
     * Projects that began between two days. A project with no start date began when it was made.
     *
     * @return Collection<int, array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}>
     */
    private function startedBetween(string $from, string $to): Collection
    {
        $to = min($to, $this->today->toDateString());

        return $this->dates->filter(function (array $p) use ($from, $to): bool {
            $started = $p['starts'] ?? $p['created'];

            return $started >= $from && $started <= $to;
        });
    }

    /**
     * A day that is set, and falls from one day to another. Either end can be left open.
     */
    private function within(?string $day, ?string $from, ?string $to): bool
    {
        return $day !== null && ($from === null || $day >= $from) && ($to === null || $day <= $to);
    }

    /**
     * @param  array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}  $project
     */
    private function isDone(array $project): bool
    {
        return $project['status'] === ProjectStatus::Done;
    }

    /**
     * Finished on or before its due date. A project with no due date was never late.
     *
     * @param  array{status: ProjectStatus, created: string, starts: string|null, due: string|null, completed: string|null}  $project
     */
    private function onTime(array $project): bool
    {
        return $project['due'] === null || $project['completed'] <= $project['due'];
    }

    /**
     * The last 14 days, 12 weeks from Monday, or 12 months, oldest first, ending with this one.
     *
     * @return Collection<int, array{start: string, end: string, label: string}>
     */
    private function buckets(string $period): Collection
    {
        return collect(range($period === 'days' ? 13 : 11, 0))->map(function (int $back) use ($period): array {
            $from = match ($period) {
                'days'  => $this->today->subDays($back),
                'weeks' => $this->today->startOfWeek(CarbonInterface::MONDAY)->subWeeks($back),
                default => $this->today->startOfMonth()->subMonthsNoOverflow($back),
            };

            $to = match ($period) {
                'days'  => $from,
                'weeks' => $from->addDays(6),
                default => $from->endOfMonth(),
            };

            $label = match (true) {
                $back === 0 && $period === 'days'  => 'Today',
                $back === 0 && $period === 'weeks' => 'This week',
                $back === 0                        => 'This month',
                $period === 'months'               => $from->format('M'),
                default                            => $from->format('M j'),
            };

            return [
                'start' => $from->toDateString(),
                'end'   => $to->toDateString(),
                'label' => $label,
            ];
        });
    }

    /**
     * Such as "+18%", or null when there is nothing to compare with.
     */
    private function change(int $now, int $before): ?string
    {
        if ($before === 0) {
            return null;
        }

        $percent = (int) round(($now - $before) / $before * 100);

        return ($percent >= 0 ? '+' : '').$percent.'%';
    }

    /**
     * A day, such as 2026-12-17, at its start in the person's time zone.
     */
    private function date(string $day): CarbonImmutable
    {
        return CarbonImmutable::parse($day, $this->now->getTimezone())->startOfDay();
    }

    /**
     * A stored time as a day in the person's calendar.
     */
    private function day(?CarbonInterface $at): ?string
    {
        return $at?->copy()->setTimezone($this->now->getTimezone())->toDateString();
    }
}
