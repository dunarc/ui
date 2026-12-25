<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Database\Factories\AdminFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Someone who can open the owner admin.
 *
 * @property int $user_id
 * @property int|null $added_by
 * @property Carbon|null $created_at
 */
#[Guarded(['id'])]
class Admin extends Model
{
    /** @use HasFactory<AdminFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function addedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'added_by');
    }

    /**
     * The app owner: the admin `php artisan app:admin:add` made, whom nobody added.
     */
    public function isOwner(): bool
    {
        return $this->added_by === null;
    }
}
