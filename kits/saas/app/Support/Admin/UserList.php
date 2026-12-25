<?php

namespace App\Support\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use App\Enums\SocialProvider;
use App\Models\SocialAccount;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Query\Builder as QueryBuilder;

/**
 * The owner admin's list of users: the search, the tab (everyone, not confirmed, suspended, admins), the filters and
 * the order, read from the address so a link or a reload keeps them. The CSV export uses the same list.
 */
final class UserList
{
    /** The tabs above the list. */
    public const TABS = ['everyone', 'unconfirmed', 'suspended', 'admins'];

    /** The columns the list can be put in order by. */
    private const SORTS = [
        'name'   => 'name',
        'joined' => 'created_at',
    ];

    public function __construct(private Request $request) {}

    /**
     * Everyone, with the tab, search and filters applied, in order.
     *
     * @return Builder<User>
     */
    public function query(): Builder
    {
        $search = $this->request->string('search')->trim()->value();
        $tab = $this->tab();
        $twoFactor = $this->request->query('two_factor');
        $sort = self::SORTS[$this->request->string('sort')->value()] ?? 'created_at';
        $direction = $this->request->query('direction') === 'asc' ? 'asc' : 'desc';
        $with = ['admin', 'suspension'];
        // @kit teams
        $with[] = 'teams';
        // @end

        return User::query()
            ->with($with)
            ->when($search !== '', fn (Builder $query) => $query->whereAny(['name', 'email'], 'like', "%{$search}%"))
            ->when($tab === 'unconfirmed', fn (Builder $query) => $query->whereNull('email_verified_at'))
            ->when($tab === 'suspended', fn (Builder $query) => $query->whereHas('suspension'))
            ->when($tab === 'admins', fn (Builder $query) => $query->whereHas('admin'))
            ->when($twoFactor === 'on', fn (Builder $query) => $query->whereNotNull('two_factor_confirmed_at'))
            ->when($twoFactor === 'off', fn (Builder $query) => $query->whereNull('two_factor_confirmed_at'))
            ->when($this->request->string('via')->value(), fn (Builder $query, string $via) => $this->signsInWith($query, $via))
            ->when(self::sessionsInDatabase(), fn (Builder $query) => $query->addSelect(['users.*', 'last_seen' => self::lastSeen()]))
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
        $users = $this->query()->paginate(max(1, min($this->request->integer('per_page', 10), 50)))->withQueryString();
        $ways = self::ways($users->getCollection());

        return $users->through(fn (User $user) => self::row($user, $ways[$user->getKey()] ?? []));
    }

    /**
     * How many people each tab holds, whatever the search.
     *
     * @return array<string, int>
     */
    public static function counts(): array
    {
        return [
            'everyone'    => User::query()->count(),
            'unconfirmed' => User::query()->whereNull('email_verified_at')->count(),
            'suspended'   => User::query()->whereHas('suspension')->count(),
            'admins'      => User::query()->whereHas('admin')->count(),
        ];
    }

    /**
     * The open tab.
     */
    public function tab(): string
    {
        $tab = $this->request->string('show')->value();

        return in_array($tab, self::TABS, true) ? $tab : 'everyone';
    }

    /**
     * Ways to sign in, for the "Signed up with" filter.
     *
     * @return list<array{value: string, label: string}>
     */
    public static function waysToSignIn(): array
    {
        $ways = [
            [
                'value' => 'email',
                'label' => 'Email',
            ],
        ];
        // @kit social

        foreach (SocialProvider::cases() as $provider) {
            $ways[] = [
                'value' => $provider->value,
                'label' => $provider->label(),
            ];
        }
        // @end

        return $ways;
    }

    /**
     * One person as a row of the list.
     *
     * @param  list<string>  $ways
     * @return array<string, mixed>
     */
    public static function row(User $user, array $ways): array
    {
        $row = [
            'id'        => $user->getKey(),
            'name'      => $user->name,
            'email'     => $user->email,
            'avatar'    => $user->avatar_url,
            'tag'       => self::tag($user),
            'ways'      => $ways,
            'twoFactor' => $user->hasTwoFactor(),
            'joined'    => $user->created_at?->toIso8601String(),
            'seen'      => self::seen($user),
            'url'       => route('admin.users.show', $user),
        ];
        // @kit teams
        $row['teams'] = $user->teams->pluck('name')->join(', ');
        // @end

        return $row;
    }

    /**
     * "admin", "suspended" or "unconfirmed" for the label beside a name, or null.
     */
    public static function tag(User $user): ?string
    {
        return match (true) {
            $user->isAdmin()                    => 'admin',
            $user->isSuspended()                => 'suspended',
            $user->email_verified_at === null   => 'unconfirmed',
            default                             => null,
        };
    }

    /**
     * How each person signs in: "Email" for a password they chose, and each linked provider.
     *
     * @param  Collection<int, User>  $users
     * @return array<int|string, list<string>>
     */
    public static function ways(Collection $users): array
    {
        $ways = [];

        foreach ($users as $user) {
            $ways[$user->getKey()] = $user->hasPassword() ? ['Email'] : [];
        }
        // @kit social

        $linked = SocialAccount::query()
            ->whereIn('user_id', $users->map(fn (User $user) => $user->getKey())->all())
            ->orderBy('created_at')
            ->get();

        foreach ($linked as $account) {
            $ways[$account->user_id][] = $account->provider->label();
        }
        // @end

        // Whoever has no other way in, such as someone a seeder made, signs in with their email.
        return array_map(fn (array $list) => $list === [] ? ['Email'] : $list, $ways);
    }

    /**
     * When their last session was active, while sessions are kept in the database.
     */
    public static function seen(User $user): ?string
    {
        $seen = $user->getAttribute('last_seen');

        return is_numeric($seen) ? now()->setTimestamp((int) $seen)->toIso8601String() : null;
    }

    /**
     * Whether "Last seen" can be read from the sessions table.
     */
    public static function sessionsInDatabase(): bool
    {
        return config('session.driver') === 'database';
    }

    /**
     * Their newest session's last activity, as a column to add to the query.
     */
    public static function lastSeen(): QueryBuilder
    {
        return DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'))
            ->selectRaw('max(last_activity)')
            ->whereColumn('user_id', 'users.id');
    }

    /**
     * People who sign in with a password, or with a provider such as Google.
     *
     * @param  Builder<User>  $query
     */
    private function signsInWith(Builder $query, string $via): void
    {
        if ($via === 'email') {
            $query->whereNotNull('password_changed_at');

            return;
        }
        // @kit social

        $query->whereIn('id', SocialAccount::query()->select('user_id')->where('provider', $via));
        // @end
    }
}
