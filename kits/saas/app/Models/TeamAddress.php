<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * An address a team had before, such as /halcyon after it became /halcyon-studio.
 *
 * @property int|string $team_id
 * @property string $slug
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class TeamAddress extends Model
{
    /**
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * Changed within the days in config/teams.php, so it still leads to the team.
     *
     * @param  Builder<TeamAddress>  $query
     */
    public function scopeRecent(Builder $query): void
    {
        $query->where('updated_at', '>', now()->subDays((int) config('teams.old_address_days')));
    }
}
