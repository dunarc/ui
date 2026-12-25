<?php

namespace App\Models\Concerns;

use App\Models\Team;
use App\Models\User;
use App\Models\ProjectMove;
use App\Models\AccessRequest;
use App\Enums\ProjectVisibility;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * What a project has with teams: the team it belongs to, its members, who can see it and who asked to join.
 *
 * @property int|string $team_id
 * @property ProjectVisibility $visibility
 */
trait BelongsToTeam
{
    /**
     * Reads who can see it as a ProjectVisibility.
     */
    public function initializeBelongsToTeam(): void
    {
        $this->mergeCasts(['visibility' => ProjectVisibility::class]);
    }

    /**
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * The people on it, besides its owner.
     *
     * @return BelongsToMany<User, $this>
     */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_members')
            ->withTimestamps()
            ->orderBy('users.name');
    }

    /**
     * People who asked to be added, oldest first.
     *
     * @return HasMany<AccessRequest, $this>
     */
    public function accessRequests(): HasMany
    {
        return $this->hasMany(AccessRequest::class)->oldest()->oldest('id');
    }

    /**
     * Its owner or one of its members.
     */
    public function isOn(User $user): bool
    {
        return $this->owner()->is($user) || $this->members()->whereKey($user->id)->exists();
    }

    /**
     * An old key of a project that moved to another team of theirs opens its new address, which says where it went.
     */
    private function followMove(mixed $value): null
    {
        $user = auth()->user();
        $number = preg_match('/(\d+)$/', (string) $value, $match) === 1 ? (int) $match[1] : 0;
        $moved = null;

        if ($user instanceof User) {
            $moved = ProjectMove::query()
                ->with('project.team')
                ->where('from_team_id', $user->current_team_id)
                ->where('from_number', $number)
                ->latest('id')
                ->first()?->project;
        }

        if ($moved && request()->isMethod('GET') && $user->roleIn($moved->team)) {
            $old = config('projects.prefix').'-'.$number;

            $redirect = redirect()->route('projects.show', $moved->routeParameters())
                ->with('info', "{$old} moved to {$moved->team->name} and is {$moved->key} now.");

            throw new HttpResponseException($redirect);
        }

        return null;
    }
}
