<?php

namespace App\Models;

use App\Enums\TeamRole;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Someone's place in a team.
 *
 * @property TeamRole $role
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Membership extends Pivot
{
    protected $table = 'team_user';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'role' => TeamRole::class,
        ];
    }
}
