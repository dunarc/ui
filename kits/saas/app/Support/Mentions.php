<?php

namespace App\Support;

use App\Models\User;
use App\Enums\TeamRole;
use App\Models\Project;
use App\Enums\ProjectVisibility;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/**
 * Who can be mentioned in a project's comments: the people who can see it.
 */
final class Mentions
{
    /**
     * Without teams, a project has one person: its owner. With teams, everyone in the team when the project is for
     * everyone, or else its owner, its members, and the team's owners and admins.
     *
     * @return Collection<int, User>
     */
    public static function people(Project $project): Collection
    {
        $people = User::query()->whereKey($project->owner_id);
        // @kit teams
        $people = $project->team->members()
            ->getQuery()
            ->when($project->visibility === ProjectVisibility::Members, fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereKey($project->owner_id)
                ->orWhereIn('team_user.role', [TeamRole::Owner->value, TeamRole::Admin->value])
                ->orWhereHas('joinedProjects', fn (Builder $projects) => $projects->whereKey($project->getKey()))));
        // @end

        return $people->orderBy('name')->get();
    }

    /**
     * The people as XCommentBox lists them.
     *
     * @return list<array{id: int|string, name: string, src: string|null}>
     */
    public static function forBox(Project $project): array
    {
        $people = self::people($project)
            ->map(fn (User $user): array => [
                'id'   => $user->id,
                'name' => $user->name,
                'src'  => $user->avatar_url,
            ])
            ->all();

        return array_values($people);
    }
}
