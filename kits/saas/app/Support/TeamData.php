<?php

namespace App\Support;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Project;
use App\Models\Membership;
use App\Models\ProjectFile;
use App\Models\AccessRequest;
use App\Models\TeamInvitation;
use App\Enums\ProjectVisibility;
use Illuminate\Support\Facades\DB;

/**
 * What pages show about teams: the switcher, the people pickers, a project's Members tab and Settings › General and Members.
 */
final class TeamData
{
    /**
     * The switcher in the side menu. Shared with every page.
     *
     * @return array<string, mixed>
     */
    public static function switcher(User $user, Team $team): array
    {
        return [
            'current' => [
                ...self::summary($team),
                'role'    => $user->roleIn($team)?->value,
                'members' => $team->members()->count(),
                'invites' => $team->invitations()->where('expires_at', '>', now())->count(),
                // @kit billing
                'plan'  => $team->plan()->name(),
                'seats' => self::seats($team),
                // @end
            ],
            // By name, which ⌃1 to ⌃9 follow.
            'teams' => $user->teams()
                ->withCount('members')
                ->get()
                ->map(fn (Team $other): array => [
                    ...self::summary($other),
                    'role'    => $other->getRelation('membership')->role->label(),
                    'members' => $other->members_count,
                ])
                ->all(),
        ];
    }

    // @kit billing
    /**
     * The seats card in the side menu and the line above the invite box: seats on a plan priced per seat, or the
     * member limit of a flat plan. Null when the plan has room for any number of people.
     *
     * @return array{taken: int, limit: int, left: int, perSeat: bool}|null
     */
    public static function seats(Team $team): ?array
    {
        $limit = $team->memberLimit();

        if ($limit === null) {
            return null;
        }

        $taken = $team->seatsTaken();

        return [
            'taken'   => $taken,
            'limit'   => $limit,
            'left'    => max(0, $limit - $taken),
            'perSeat' => $team->plan()->perSeat(),
        ];
    }

    // @end
    /**
     * @return array{slug: string, name: string, logo: string|null}
     */
    public static function summary(Team $team): array
    {
        return [
            'slug' => $team->slug,
            'name' => $team->name,
            'logo' => $team->logo_url,
        ];
    }

    /**
     * Everyone in the team, for the Owner and Members pickers.
     *
     * @return list<array<string, mixed>>
     */
    public static function people(Team $team): array
    {
        $people = $team->members()
            ->orderBy('name')
            ->get()
            ->map(fn (User $person): array => [
                'id'       => $person->id,
                'name'     => $person->name,
                'email'    => $person->email,
                'avatar'   => $person->avatar_url,
                'jobTitle' => $person->job_title,
            ])
            ->all();

        return array_values($people);
    }

    /**
     * A project's Members tab: who is on it, who asked to be, and who can see it.
     *
     * @return array<string, mixed>
     */
    public static function project(Project $project, User $viewer): array
    {
        $team = $project->team;
        $project->loadMissing(['owner', 'members', 'accessRequests.user']);
        $person = fn (User $user, bool $owner = false): array => [
            'id'       => $user->id,
            'name'     => $user->name,
            'email'    => $user->email,
            'avatar'   => $user->avatar_url,
            'jobTitle' => $user->job_title,
            'owner'    => $owner,
            'role'     => self::roleName($user->roleIn($team)),
        ];

        $canManage = $viewer->can('update', $project);
        $others = $project->members->reject(fn (User $user) => $user->is($project->owner))
            ->map(fn (User $user) => $person($user))
            ->values()
            ->all();
        // Owners and admins, who can always open it.
        $runners = $team->runners()
            ->map(fn (User $user): array => [
                'name'   => $user->name,
                'avatar' => $user->avatar_url,
                'role'   => self::roleName($user->roleIn($team)),
            ])
            ->all();

        return [
            'people'     => [$person($project->owner, true), ...$others],
            // Only people who can answer them see who asked.
            'requests'   => ! $canManage ?
                [] :
                $project->accessRequests->map(fn (AccessRequest $request): array => [
                    'id'     => $request->id,
                    'note'   => $request->note,
                    'at'     => $request->created_at?->toIso8601String(),
                    'person' => $person($request->user),
                ])->all(),
            'visibility'   => $project->visibility->value,
            'visibilities' => array_map(fn (ProjectVisibility $visibility): array => [
                'value' => $visibility->value,
                'label' => $visibility->label(),
            ], ProjectVisibility::cases()),
            'teamName'   => $team->name,
            'teamSize'   => $team->members()->count(),
            'runners'    => array_values($runners),
            'team'       => self::people($team),
            'canManage'  => $canManage,
            'canOwn'     => $viewer->can('delete', $project),
            'moveTo'     => self::moveTo($project, $viewer),
        ];
    }

    /**
     * Settings › General.
     *
     * @return array<string, mixed>
     */
    public static function general(Team $team, User $viewer): array
    {
        $owner = $team->owner();

        return [
            ...self::summary($team),
            'role'     => $viewer->roleIn($team)?->value,
            'owner'    => $owner ? [
                'id'     => $owner->id,
                'name'   => $owner->name,
                'email'  => $owner->email,
                'avatar' => $owner->avatar_url,
            ] : null,
            'projects' => $team->projects()->count(),
            'files'    => [
                'count' => ProjectFile::query()
                    ->whereIn('project_id', $team->projects()->withTrashed()->select('id'))
                    ->count(),
                'size'  => (int) ProjectFile::query()
                    ->whereIn('project_id', $team->projects()->withTrashed()->select('id'))
                    ->sum('size'),
            ],
            'members'  => $team->members()->count(),
            'oldDays'  => (int) config('teams.old_address_days'),
            // Their own projects here, which go to the owner if they leave.
            'mine'     => self::owned($team, $viewer),
            // Where they go after deleting it.
            'next'     => $viewer->teams()->whereKeyNot($team->getKey())->first()?->name,
            // @kit billing
            // The paid plan that ends with the team, if it has one.
            'endsPlan' => $team->subscribedPrice() !== null ? $team->plan()->name() : null,
            // @end
        ];
    }

    /**
     * Settings › Members.
     *
     * @return array<string, mixed>
     */
    public static function members(Team $team, User $viewer): array
    {
        $members = $team->members()
            ->get()
            ->sortBy(fn (User $user): string => self::rank($user->getRelation('membership')).$user->name)
            ->values();

        return [
            'members' => $members->map(function (User $user) use ($team, $viewer): array {
                /** @var Membership $membership */
                $membership = $user->getRelation('membership');

                return [
                    'id'         => $user->id,
                    'name'       => $user->name,
                    'email'      => $user->email,
                    'avatar'     => $user->avatar_url,
                    'role'       => $membership->role->value,
                    'roleLabel'  => $membership->role->label(),
                    'you'        => $user->is($viewer),
                    'lastActive' => self::lastActive($user),
                    // What Remove from team hands on.
                    'projects'   => self::owned($team, $user),
                    'onProjects' => $user->joinedProjects()
                        ->where('team_id', $team->getKey())
                        ->count(),
                ];
            })->all(),
            'invitations' => $team->invitations()
                ->with('inviter')
                ->get()
                ->map(fn (TeamInvitation $invitation): array => [
                    'id'      => $invitation->id,
                    'email'   => $invitation->email,
                    'role'    => $invitation->role->label(),
                    'by'      => $invitation->inviter?->name,
                    'sent'    => $invitation->updated_at?->toIso8601String(),
                    'expired' => $invitation->hasExpired(),
                    'expires' => $invitation->expires_at->toIso8601String(),
                ])
                ->all(),
            'roles'      => TeamRole::options(),
            'inviteDays' => (int) config('teams.invite_days'),
        ];
    }

    /**
     * Move to another team: the person's other teams, who is in each, and the key the project would get there.
     *
     * @return list<array<string, mixed>>
     */
    private static function moveTo(Project $project, User $viewer): array
    {
        if (! $viewer->can('delete', $project)) {
            return [];
        }

        $teams = $viewer->teams()
            ->whereKeyNot($project->team->getKey())
            ->withCount('projects')
            ->get()
            ->map(fn (Team $other): array => [
                ...self::summary($other),
                'role'      => $other->getRelation('membership')->role->label(),
                'members'   => $other->members()->count(),
                'projects'  => $other->projects_count,
                'memberIds' => $other->members()->pluck('users.id')->all(),
                'nextKey'   => self::nextKey($other),
            ])
            ->all();

        return array_values($teams);
    }

    /**
     * The key a project moved into the team gets: after its last one, deleted ones included.
     */
    private static function nextKey(Team $team): string
    {
        $last = (int) Project::withTrashed()->where('team_id', $team->getKey())->max('number');

        return config('projects.prefix').'-'.($last + 1);
    }

    private static function rank(mixed $membership): string
    {
        $role = $membership instanceof Membership ? $membership->role : TeamRole::Member;

        return (string) array_search($role, TeamRole::cases(), true);
    }

    /**
     * "Team owner", "Admin" or "Member", as a project's people show it.
     */
    private static function roleName(?TeamRole $role): string
    {
        return $role === TeamRole::Owner ? 'Team owner' : ($role ?? TeamRole::Member)->label();
    }

    /**
     * The projects someone owns in the team, for the dialogs that hand them on.
     *
     * @return list<array{name: string, key: string, colour: string}>
     */
    private static function owned(Team $team, User $user): array
    {
        $projects = $team->projects()
            ->where('owner_id', $user->id)
            ->orderBy('name')
            ->get()
            ->map(fn (Project $project): array => [
                'name'   => $project->name,
                'key'    => $project->key,
                'colour' => $project->colour,
            ])
            ->all();

        return array_values($projects);
    }

    /**
     * When they last did something in the app, from their newest session, or null when it is not known.
     */
    private static function lastActive(User $user): ?string
    {
        if (config('session.driver') !== 'database') {
            return null;
        }

        $last = DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'))
            ->where('user_id', $user->getAuthIdentifier())
            ->max('last_activity');

        return $last ? date(DATE_ATOM, (int) $last) : null;
    }
}
