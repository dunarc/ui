<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A project's key in the team it left, so the old address can say where it went.
 *
 * @property int|string $from_team_id
 * @property int $from_number
 * @property int|string $project_id
 */
#[Guarded(['id'])]
class ProjectMove extends Model
{
    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
