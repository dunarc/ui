<?php

namespace App\Support;

use App\Models\User;
use App\Models\Project;
use App\Models\ProjectView;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Enums\ProjectStatus;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;

/**
 * The projects list: which view is open, the search, the filters and the order, read from the address
 * so a link or a reload keeps them. Saved views keep the same fields.
 */
final class ProjectList
{
    /** The views every account has, before the ones people save. */
    public const VIEWS = [
        'all' => 'All projects',
        // @kit teams
        'mine' => 'Mine',
        // @end
        'at-risk'       => 'At risk',
        'due-this-week' => 'Due this week',
        'archived'      => 'Archived',
    ];

    /** The orders the Sort menu offers, and the way each one starts. */
    public const SORTS = [
        'due'     => 'asc',
        'name'    => 'asc',
        'updated' => 'desc',
        'created' => 'desc',
    ];

    /** The fields a saved view keeps. */
    public const SAVED = ['search', 'status', 'area', 'due_preset', 'due_from', 'due_to', 'sort', 'direction'];

    private CarbonImmutable $today;

    /**
     * @param  array<string, mixed>  $query
     */
    private function __construct(private User $user, public readonly array $query)
    {
        $this->today = CarbonImmutable::now($user->timezone ?: config('app.timezone'))
            ->startOfDay();
    }

    /**
     * Reads the address. A saved view fills in what it kept, and anything in the address wins.
     */
    public static function fromRequest(Request $request, User $user): self
    {
        $view = (string) $request->query('view', 'all');
        $saved = self::isSaved($view) ? $user->projectViews()->find($view) : null;

        if (! $saved && ! array_key_exists($view, self::VIEWS)) {
            $view = 'all';
        }

        $query = [...($saved instanceof ProjectView ? $saved->query : []), ...$request->only(self::SAVED)];
        $sort = array_key_exists((string) ($query['sort'] ?? ''), self::SORTS) ?
            (string) $query['sort'] :
            'due';

        return new self($user, [
            'view'       => $view,
            'search'     => trim((string) ($query['search'] ?? '')),
            'status'     => self::list($query['status'] ?? [], array_column(ProjectStatus::cases(), 'value')),
            'area'       => self::list($query['area'] ?? []),
            'due_preset' => isset($query['due_preset']) ? (string) $query['due_preset'] : null,
            'due_from'   => self::day($query['due_from'] ?? null),
            'due_to'     => self::day($query['due_to'] ?? null),
            'sort'       => $sort,
            'direction'  => in_array($query['direction'] ?? null, ['asc', 'desc'], true) ?
                $query['direction'] :
                self::SORTS[$sort],
            'mode'       => $request->query('mode') === 'board' ? 'board' : 'list',
            'per_page'   => max(5, min(50, $request->integer('per_page', 10))),
        ]);
    }

    /**
     * A saved view is named by its id, a number or a UUID. The others by a word, such as at-risk.
     */
    public static function isSaved(string $view): bool
    {
        return ctype_digit($view) || Str::isUuid($view);
    }

    /**
     * The projects this view, search and filters leave, in the chosen order.
     *
     * @return Builder<Project>
     */
    public function projects(): Builder
    {
        $query = $this->view($this->query['view']);

        $this->filter($query, $this->query);

        $direction = $this->query['direction'];

        match ($this->query['sort']) {
            'name'    => $query->orderBy('name', $direction),
            'updated' => $query->orderBy('updated_at', $direction),
            'created' => $query->orderBy('number', $direction),
            // Projects with no due date go last either way.
            default => $query->orderByRaw('due_on is null')->orderBy('due_on', $direction),
        };

        return $query->orderBy('number', $direction);
    }

    /**
     * The tabs above the list, with how many projects each holds.
     *
     * @return list<array{value: string, label: string, count: int, saved: bool, id: int|string|null}>
     */
    public function views(): array
    {
        $views = [];

        foreach (self::VIEWS as $value => $label) {
            $views[] = [
                'value' => $value,
                'label' => $label,
                'count' => $this->view($value)->count(),
                'saved' => false,
                'id'    => null,
            ];
        }

        foreach ($this->user->projectViews as $saved) {
            $query = $this->view('all');
            $this->filter($query, $saved->query);
            $views[] = [
                'value' => (string) $saved->id,
                'label' => $saved->name,
                'count' => $query->count(),
                'saved' => true,
                'id'    => $saved->id,
            ];
        }

        return $views;
    }

    /**
     * The fields to keep when the open search and filters are saved as a view.
     *
     * @return array<string, mixed>
     */
    public function toSave(): array
    {
        return array_filter(
            array_intersect_key($this->query, array_flip(self::SAVED)),
            fn (mixed $value): bool => $value !== null && $value !== '' && $value !== [],
        );
    }

    /**
     * A view without the search and filters on top.
     *
     * @return Builder<Project>
     */
    private function view(string $view): Builder
    {
        $query = Project::query()->visibleTo($this->user)->withProgress()->with('owner');
        // @kit teams
        // The Team column's faces.
        $query->with('members');
        // @end

        return match ($view) {
            'archived' => $query->whereNotNull('archived_at'),
            // @kit teams
            // The ones they own or are on.
            'mine' => $query->notArchived()->where(fn (Builder $query) => $query
                ->where('owner_id', $this->user->id)
                ->orWhereHas('members', fn (Builder $members) => $members->whereKey($this->user->id))),
            // @end
            'at-risk'       => $query->notArchived()->where('status', ProjectStatus::AtRisk),
            'due-this-week' => $query->notArchived()
                ->where('status', '!=', ProjectStatus::Done)
                ->whereBetween('due_on', [$this->today->toDateString(), $this->today->endOfWeek(CarbonInterface::SUNDAY)->toDateString()]),
            default => $query->notArchived(),
        };
    }

    /**
     * @param  Builder<Project>  $query
     * @param  array<string, mixed>  $filters
     */
    private function filter(Builder $query, array $filters): void
    {
        $search = trim((string) ($filters['search'] ?? ''));
        $statuses = self::list($filters['status'] ?? [], array_column(ProjectStatus::cases(), 'value'));
        $areas = self::list($filters['area'] ?? []);
        $from = self::day($filters['due_from'] ?? null);
        $to = self::day($filters['due_to'] ?? null);

        $query
            ->when($search !== '', function (Builder $query) use ($search): void {
                // A key such as HAL-142, or a name.
                $number = preg_match('/^[A-Za-z]*-?(\d+)$/', $search, $match) === 1 ?
                    (int) $match[1] :
                    null;

                $query->where(fn (Builder $query) => $query
                    ->whereLike('name', "%{$search}%")
                    ->orWhereLike('area', "%{$search}%")
                    ->when($number, fn (Builder $query, int $number) => $query->orWhere('number', $number)));
            })
            ->when($statuses, fn (Builder $query) => $query->whereIn('status', $statuses))
            ->when($areas, fn (Builder $query) => $query->whereIn('area', $areas))
            ->when($from, fn (Builder $query) => $query->whereDate('due_on', '>=', (string) $from))
            ->when($to, fn (Builder $query) => $query->whereDate('due_on', '<=', (string) $to));
    }

    /**
     * A list from the address, with only the values allowed when there is a list of them.
     *
     * @param  list<string>|null  $allowed
     * @return list<string>
     */
    private static function list(mixed $value, ?array $allowed = null): array
    {
        $values = array_values(array_filter(array_map(strval(...), is_array($value) ? $value : [$value]), fn (string $item): bool => $item !== ''));

        return $allowed === null ? $values : array_values(array_intersect($values, $allowed));
    }

    /**
     * A day such as 2026-12-19, or null for anything else.
     */
    private static function day(mixed $value): ?string
    {
        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1 ?
            $value :
            null;
    }
}
