<?php

namespace App\Models;

use App\Enums\TeamRole;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * An invite to a team, sent by email. Only a hash of its link's token is kept.
 *
 * @property int|string $team_id
 * @property string $email
 * @property TeamRole $role
 * @property int|null $invited_by
 * @property string $token
 * @property Carbon $expires_at
 * @property Carbon|null $accepted_at
 * @property Carbon|null $cancelled_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class TeamInvitation extends Model
{
    /**
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    /**
     * Not taken or cancelled yet, whether or not its link still works. Settings › Members lists these.
     *
     * @param  Builder<TeamInvitation>  $query
     */
    public function scopePending(Builder $query): void
    {
        $query->whereNull('accepted_at')->whereNull('cancelled_at');
    }

    /**
     * Starts the clock again with a new link, and gives back the token for the email. The old link stops working.
     */
    public function renew(): string
    {
        $token = Str::random(40);

        $this->forceFill([
            'token'        => self::hash($token),
            'expires_at'   => now()->addDays((int) config('teams.invite_days')),
            'accepted_at'  => null,
            'cancelled_at' => null,
        ])->save();

        return $token;
    }

    public function hasExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function isCancelled(): bool
    {
        return $this->cancelled_at !== null;
    }

    /**
     * Accepted already, or the person opening it is in the team already.
     */
    public function isUsedBy(?User $user): bool
    {
        return $this->accepted_at !== null || ($user && $this->team->hasMember($user));
    }

    /**
     * It was sent to this person's email.
     */
    public function isFor(User $user): bool
    {
        return strtolower($this->email) === strtolower($user->email);
    }

    /**
     * Someone has an account with the email it was sent to.
     */
    public function hasAccount(): bool
    {
        return User::query()->where('email', $this->email)->exists();
    }

    /**
     * Its link can still be used.
     */
    public function isOpen(): bool
    {
        return $this->accepted_at === null && ! $this->isCancelled() && ! $this->hasExpired();
    }

    /**
     * The invite a link's token belongs to.
     */
    public static function findByToken(string $token): ?self
    {
        return self::query()->where('token', self::hash($token))->first();
    }

    public static function hash(string $token): string
    {
        return hash('sha256', $token);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'role'         => TeamRole::class,
            'expires_at'   => 'datetime',
            'accepted_at'  => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }
}
