<?php

namespace App\Support\Admin;

use App\Models\Team;
use App\Enums\TeamRole;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * The owner admin's list of teams, and the panel of the one that is open. The search, the tab and the order are read
 * from the address, so a link or a reload keeps them.
 */
final class TeamList
{
    /** The columns the list can be put in order by. */
    private const SORTS = [
        'name'  => 'name',
        'since' => 'created_at',
    ];

    public function __construct(private Request $request) {}

    /**
     * Every team, with the search and tab applied, in order.
     *
     * @return Builder<Team>
     */
    public function query(): Builder
    {
        $search = $this->request->string('search')->trim()->value();
        $sort = self::SORTS[$this->request->string('sort')->value()] ?? 'created_at';
        $direction = $this->request->query('direction') === 'asc' ? 'asc' : 'desc';
        $teams = Team::query();
        // @kit billing
        $teams = self::on($this->tab());
        // @end

        return $teams
            ->when($search !== '', fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereLike('name', "%{$search}%")
                ->orWhereHas('members', fn (Builder $member) => $member
                    ->where('team_user.role', TeamRole::Owner->value)
                    ->whereAny(['users.name', 'users.email'], 'like', "%{$search}%"))))
            ->orderBy($sort, $direction)
            ->orderBy('id', $direction);
    }

    /**
     * One page of the list, in the shape the page's table takes.
     *
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function page(): LengthAwarePaginator
    {
        return $this->query()
            ->withCount('members')
            ->paginate(max(1, min($this->request->integer('per_page', 10), 50)))
            ->withQueryString()
            ->through(fn (Team $team): array => self::row($team));
    }

    /**
     * The open tab: all, paying, trial or due. Without billing there is only all.
     */
    public function tab(): string
    {
        $tab = $this->request->string('show')->value();

        return in_array($tab, ['paying', 'trial', 'due'], true) ? $tab : 'all';
    }

    /**
     * How many teams each tab holds, whatever the search.
     *
     * @return array<string, int>
     */
    public static function counts(): array
    {
        $counts = ['all' => Team::query()->count()];
        // @kit billing

        foreach (['paying', 'trial', 'due'] as $tab) {
            $counts[$tab] = self::on($tab)->count();
        }
        // @end

        return $counts;
    }

    /**
     * The team whose panel is open, from ?team= in the address.
     *
     * @return array<string, mixed>|null
     */
    public function panel(): ?array
    {
        $team = Team::query()->withCount('members')->find($this->request->query('team'));

        if (! $team instanceof Team) {
            return null;
        }

        $panel = self::row($team);
        // @kit billing
        $panel['billing'] = $team->toAdminPanel();
        // @end

        return $panel;
    }

    /**
     * One team as a row of the list.
     *
     * @return array<string, mixed>
     */
    private static function row(Team $team): array
    {
        $owner = $team->owner();
        $row = [
            'id'      => $team->getKey(),
            'name'    => $team->name,
            'logo'    => $team->logo_url,
            'since'   => $team->created_at?->toIso8601String(),
            'members' => (int) $team->getAttribute('members_count'),
            'owner'   => $owner !== null ? [
                'id'     => $owner->getKey(),
                'name'   => $owner->name,
                'email'  => $owner->email,
                'avatar' => $owner->avatar_url,
                'url'    => route('admin.users.show', $owner),
            ] : null,
        ];
        // @kit billing
        $row = [
            ...$row,
            ...$team->toAdminRow(),
        ];
        // @end

        return $row;
    }
    // @kit billing

    /**
     * The teams of a tab: those with a running plan, on the trial, or with a payment that failed.
     *
     * @return Builder<Team>
     */
    private static function on(string $tab): Builder
    {
        $paying = Revenue::latest()->where('to_monthly', '>', 0)->select('team_id');

        return match ($tab) {
            'paying' => Team::query()->whereIn('id', $paying),
            'trial'  => Team::query()->where('trial_ends_at', '>', now())->whereNotIn('id', $paying),
            'due'    => Team::query()->whereIn('id', Revenue::failed()->select('team_id')),
            default  => Team::query(),
        };
    }
    // @end
}
