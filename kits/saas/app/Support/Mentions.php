<?php

namespace App\Support;

use App\Models\User;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection;

/**
 * Who can be mentioned in a project's comments: the people who can see it.
 */
final class Mentions
{
    /**
     * Without teams, a project has one person: its owner.
     *
     * @return Collection<int, User>
     */
    public static function people(Project $project): Collection
    {
        return User::query()->whereKey($project->owner_id)->orderBy('name')->get();
    }

    /**
     * The people as XCommentBox lists them.
     *
     * @return list<array{id: int|string, name: string, src: string|null}>
     */
    public static function forBox(Project $project): array
    {
        return array_values(self::people($project)->map(fn (User $user): array => [
            'id'   => $user->id,
            'name' => $user->name,
            'src'  => $user->avatar_url,
        ])->all());
    }
}
