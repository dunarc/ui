<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A view of the projects list someone saved, such as "Design, due soon".
 *
 * @property int $user_id
 * @property string $name
 * @property array<string, mixed> $query
 */
#[Guarded(['id'])]
class ProjectView extends Model
{
    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Only the signed-in person's own views can be opened or removed.
     *
     * @param  mixed  $value
     * @param  string|null  $field
     */
    public function resolveRouteBinding($value, $field = null): ?self
    {
        return static::query()->where('user_id', auth()->id())->whereKey($value)->first();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'query' => 'array',
        ];
    }
}
