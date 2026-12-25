<?php

namespace App\Models;

use LogicException;
use App\Enums\AuditKind;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One thing an admin did, such as "Suspended Adaeze Braithwaite". Entries are only ever added: changing or deleting one
 * throws. They are kept for two years, then `php artisan model:prune` removes them.
 *
 * @property int|null $admin_id
 * @property string $admin_name
 * @property AuditKind $kind
 * @property string $text
 * @property string|null $reason
 * @property int|null $user_id
 * @property string|null $ip
 * @property Carbon $created_at
 */
#[Guarded(['id'])]
class AdminAudit extends Model
{
    use MassPrunable;

    public const UPDATED_AT = null;

    /**
     * @return BelongsTo<User, $this>
     */
    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    /**
     * The person it was about, if any.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    // @kit teams

    /**
     * The team it was about, if any.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }
    // @end

    /**
     * Entries older than two years.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()->where('created_at', '<', now()->subYears(2));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind'       => AuditKind::class,
            'created_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(fn () => throw new LogicException('Audit log entries cannot be changed.'));
        static::deleting(fn () => throw new LogicException('Audit log entries cannot be deleted.'));
    }
}
