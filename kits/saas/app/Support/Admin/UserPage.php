<?php

namespace App\Support\Admin;

use App\Models\Team;
use App\Models\User;
use App\Billing\Money;
use App\Enums\TeamRole;
use App\Models\AdminNote;
use App\Models\AdminAudit;
use App\Models\SocialAccount;
use App\Actions\Admin\DeleteUser;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Query\Builder as QueryBuilder;

/**
 * One person in the owner admin: who they are, their teams, what happened to their account, the admins' notes, and
 * what an admin may do from here.
 */
final class UserPage
{
    /**
     * @return array<string, mixed>
     */
    public static function for(User $user, User $admin): array
    {
        $ways = UserList::ways(collect([$user]))[$user->getKey()] ?? [];

        $page = [
            'user'    => [
                'id'        => $user->getKey(),
                'name'      => $user->name,
                'email'     => $user->email,
                'avatar'    => $user->avatar_url,
                'verified'  => $user->email_verified_at !== null,
                'twoFactor' => $user->hasTwoFactor(),
                'joined'    => $user->created_at?->toIso8601String(),
                'seen'      => self::seen($user),
                'phone'     => $user->phone,
                'timezone'  => $user->timezone,
                'ways'      => $ways,
                'devices'   => self::devices($user),
                'tag'       => UserList::tag($user),
            ],
            'adminRole' => [
                'is'        => $user->isAdmin(),
                'owner'     => (bool) $user->admin?->isOwner(),
                'canChange' => ! $user->is($admin) && ! $user->admin?->isOwner(),
            ],
            'suspension'    => self::suspension($user),
            'history'       => self::history($user),
            'notes'         => self::notes($user),
            'deleteBlocked' => app(DeleteUser::class)->blockedBecause($user, $admin),
            'canSuspend'    => ! $user->is($admin) && ! $user->isAdmin(),
            'canSignInAs'   => Impersonation::refusal($admin, $user) === null,
        ];
        // @kit billing
        // @kit !teams
        // The person pays, so their plan and payments are here.
        $page['billing'] = fn () => $user->toAdminPanel();
        // @end
        // @end
        // @kit teams
        // The team pays, so plans and payments are on the Teams page.
        $page['billing'] = null;
        $page['teams'] = $user->teams->map(fn (Team $team) => self::team($team, $user))->all();
        // @end

        return $page;
    }

    /**
     * When they were last active, from their newest session.
     */
    private static function seen(User $user): ?string
    {
        if (! UserList::sessionsInDatabase()) {
            return null;
        }

        $seen = self::sessions($user)->max('last_activity');

        return is_numeric($seen) ? now()->setTimestamp((int) $seen)->toIso8601String() : null;
    }

    /**
     * How many devices are signed in, while sessions are kept in the database.
     */
    private static function devices(User $user): ?int
    {
        return UserList::sessionsInDatabase() ? self::sessions($user)->count() : null;
    }

    /**
     * Their rows in the sessions table.
     */
    private static function sessions(User $user): QueryBuilder
    {
        return DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'))
            ->where('user_id', $user->getAuthIdentifier());
    }

    /**
     * Why and since when they are suspended, or null.
     *
     * @return array{reason: string, since: string|null, by: string|null}|null
     */
    private static function suspension(User $user): ?array
    {
        $suspension = $user->suspension;

        if ($suspension === null) {
            return null;
        }

        return [
            'reason' => $suspension->reason,
            'since'  => $suspension->created_at->toIso8601String(),
            'by'     => $suspension->admin?->name,
        ];
    }

    /**
     * What happened to the account, newest first: signing up, linked accounts, teams joined, and what admins did.
     *
     * @return list<array{text: string, meta: string|null, at: string, kind: string}>
     */
    private static function history(User $user): array
    {
        $events = [
            [
                'text' => 'Signed up',
                'meta' => null,
                'at'   => $user->created_at?->toIso8601String() ?? '',
                'kind' => 'joined',
            ],
        ];
        // @kit social

        foreach (SocialAccount::query()->whereBelongsTo($user)->get() as $account) {
            $events[] = [
                'text' => 'Linked '.$account->provider->label(),
                'meta' => null,
                'at'   => $account->created_at?->toIso8601String() ?? '',
                'kind' => 'linked',
            ];
        }
        // @end
        // @kit teams

        foreach ($user->teams as $team) {
            $events[] = [
                'text' => "Joined {$team->name}",
                'meta' => null,
                'at'   => $team->membership->created_at?->toIso8601String() ?? '',
                'kind' => 'team',
            ];
        }
        // @end

        $audits = AdminAudit::query()->whereBelongsTo($user)->latest('id')->limit(20)->get();

        foreach ($audits as $audit) {
            $events[] = [
                'text' => $audit->text,
                'meta' => $audit->reason,
                'at'   => $audit->created_at->toIso8601String(),
                'kind' => 'admin',
            ];
        }

        usort($events, fn (array $one, array $other) => strcmp($other['at'], $one['at']));

        return array_slice($events, 0, 8);
    }

    /**
     * The admins' notes, newest first.
     *
     * @return list<array{id: int|string, body: string, by: string|null, at: string}>
     */
    private static function notes(User $user): array
    {
        $notes = $user->adminNotes()
            ->with('author')
            ->get()
            ->map(fn (AdminNote $note) => [
                'id'   => $note->getKey(),
                'body' => $note->body,
                'by'   => $note->author?->name,
                'at'   => $note->created_at->toIso8601String(),
            ])
            ->all();

        return array_values($notes);
    }
    // @kit teams

    /**
     * One of their teams, with their role in it and, with billing, its plan and what it pays a month.
     *
     * @return array<string, mixed>
     */
    private static function team(Team $team, User $user): array
    {
        $row = [
            'id'   => $team->getKey(),
            'name' => $team->name,
            'url'  => route('admin.teams.index', ['team' => $team->getKey()]),
            'role' => ($user->roleIn($team) ?? TeamRole::Member)->label(),
        ];
        // @kit billing

        $monthly = $team->monthlyRevenue();

        $row['plan'] = $team->plan()->name();
        $row['period'] = $team->billingPeriod();
        $row['monthly'] = $monthly > 0 ? Money::format($monthly) : null;
        // @end

        return $row;
    }
    // @end
}
