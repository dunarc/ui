<?php

namespace App\Billing;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Project;
use Carbon\CarbonImmutable;

/**
 * What a plan has room for, checked before something is added. Each check throws PlanLimitReached when it is full.
 */
final class Limits
{
    /**
     * Room for more projects where this person works: the team with teams, otherwise their own.
     */
    public static function projects(User $user, int $adding = 1): void
    {
        $payer = $user;
        $column = 'owner_id';
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $column = 'team_id';
        // @end

        $plan = $payer->plan();
        $limit = $plan->limit('projects');

        if ($limit !== null && Project::query()->where($column, $payer->getKey())->count() + $adding > $limit) {
            throw new PlanLimitReached("{$plan->name()} has room for {$limit} projects. Move to a bigger plan to add more.");
        }
    }
    // @kit teams

    /**
     * Room in another team for a project moved there.
     */
    public static function projectsIn(Team $team, int $adding = 1): void
    {
        $plan = $team->plan();
        $limit = $plan->limit('projects');

        if ($limit !== null && $team->projects()->count() + $adding > $limit) {
            throw new PlanLimitReached("{$team->name} is on {$plan->name()}, which has room for {$limit} projects.");
        }
    }

    /**
     * Room for more people in the team: seats on a plan priced per seat, otherwise the plan's member limit.
     */
    public static function members(Team $team, int $adding = 1): void
    {
        if ($team->hasRoomFor($adding)) {
            return;
        }

        $limit = (int) $team->memberLimit();
        $left = max(0, $limit - $team->seatsTaken());
        $plan = $team->plan();
        $room = $left === 0 ?
            'no seats left' :
            ($left === 1 ? 'one seat left' : "{$left} seats left");

        throw new PlanLimitReached($plan->perSeat()
            ? "There is {$room} on {$plan->name()}. Add seats to invite more people."
            : "{$plan->name()} has room for {$limit} members. Move to a bigger plan to invite more people.");
    }

    /**
     * Refuses the admin role on a plan without it.
     */
    public static function role(Team $team, TeamRole $role): void
    {
        if ($role === TeamRole::Admin && ! $team->plan()->allows('admins')) {
            throw new PlanLimitReached("{$team->plan()->name()} has owners and members only. Move to a bigger plan to make admins.");
        }
    }
    // @end

    /**
     * Room for a file of that many bytes in the plan's storage.
     */
    public static function storage(User $user, int $bytes): void
    {
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        $limit = $payer->storageLimit();

        if ($limit !== null && $payer->storageUsed() + $bytes > $limit) {
            $gigabytes = intdiv($limit, 1024 ** 3);

            throw new PlanLimitReached("This would go over the {$gigabytes} GB of storage on {$payer->plan()->name()}. Delete some files, or move to a bigger plan.");
        }
    }

    /**
     * Whether the plan allows something from its `allows` list, such as 'milestones'.
     */
    public static function allows(User $user, string $feature): bool
    {
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        return $payer->plan()->allows($feature);
    }

    /**
     * Refuses something the plan does not allow, such as 'import', named in the message as $what ("CSV import").
     */
    public static function require(User $user, string $feature, string $what): void
    {
        if (! self::allows($user, $feature)) {
            $plan = self::plan($user);

            throw new PlanLimitReached("{$plan->name()} does not include {$what}. Move to a bigger plan to use it.");
        }
    }

    /**
     * The plan where this person works.
     */
    public static function plan(User $user): Plan
    {
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        return $payer->plan();
    }

    /**
     * The oldest moment of activity the plan keeps, or null when it keeps all of it.
     */
    public static function historyStart(User $user): ?CarbonImmutable
    {
        $days = self::plan($user)->limit('history_days');

        return $days !== null ? CarbonImmutable::now()->subDays($days)->startOfDay() : null;
    }
}
