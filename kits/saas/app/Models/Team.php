<?php

namespace App\Models;

use App\Enums\TeamRole;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use App\Billing\Concerns\Billable;
use Database\Factories\TeamFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * A workspace that people share. Its projects, members and invites belong to it.
 *
 * @property string $name
 * @property string $slug
 * @property string|null $logo_path
 * @property Carbon|null $trial_ends_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string|null $logo_url
 * @property-read Membership|null $membership
 */
#[Guarded(['id'])]
class Team extends Model
{
    // @kit billing
    use Billable;

    // @end
    /** @use HasFactory<TeamFactory> */
    use HasFactory;

    /**
     * Everyone in the team, with their role on the pivot.
     *
     * @return BelongsToMany<User, $this, Membership, 'membership'>
     */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->using(Membership::class)
            ->as('membership')
            ->withPivot('role')
            ->withTimestamps();
    }

    /**
     * @return HasMany<TeamInvitation, $this>
     */
    public function invitations(): HasMany
    {
        return $this->hasMany(TeamInvitation::class)->pending()->latest()->latest('id');
    }

    /**
     * @return HasMany<Project, $this>
     */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }

    /**
     * Addresses it had before, which still lead to it for a while.
     *
     * @return HasMany<TeamAddress, $this>
     */
    public function oldAddresses(): HasMany
    {
        return $this->hasMany(TeamAddress::class);
    }

    /**
     * The one person who owns it.
     */
    public function owner(): ?User
    {
        return $this->members()->wherePivot('role', TeamRole::Owner->value)->first();
    }

    /**
     * Their role here, or null when they are not in the team.
     */
    public function roleOf(User $user): ?TeamRole
    {
        $role = $this->members()->whereKey($user->id)->value('team_user.role');

        return is_string($role) ? TeamRole::tryFrom($role) : null;
    }

    public function hasMember(User $user): bool
    {
        return $this->members()->whereKey($user->id)->exists();
    }

    /**
     * Owners and admins: the people told when someone joins, and who answer what members cannot.
     *
     * @return Collection<int, User>
     */
    public function runners(): Collection
    {
        return $this->members()
            ->wherePivotIn('role', [TeamRole::Owner->value, TeamRole::Admin->value])
            ->get();
    }

    /**
     * Pages use the address, such as /halcyon-studio/projects.
     */
    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Such as "halcyon-studio", from "Halcyon Studio". A number goes on the end while the address is taken.
     */
    public static function addressFor(string $name, ?self $except = null): string
    {
        $base = Str::slug($name) ?: 'team';
        $base = Str::limit($base, 40, '');

        if (self::addressIsFree($base, $except)) {
            return $base;
        }

        for ($number = 2; ; $number++) {
            if (self::addressIsFree("{$base}-{$number}", $except)) {
                return "{$base}-{$number}";
            }
        }
    }

    /**
     * Nobody has it, it was not a team's address in the last days in config/teams.php, and the app does not keep it.
     */
    public static function addressIsFree(string $slug, ?self $except = null): bool
    {
        if (self::isReserved($slug)) {
            return false;
        }

        $taken = self::query()
            ->where('slug', $slug)
            ->when($except, fn ($query) => $query->whereKeyNot($except->getKey()))
            ->exists();
        $held = TeamAddress::query()
            ->where('slug', $slug)
            ->recent()
            ->when($except, fn ($query) => $query->where('team_id', '!=', $except->getKey()))
            ->exists();

        return ! $taken && ! $held;
    }

    /**
     * A word in config/teams.php, or the first part of an address the app has outside teams, such as "settings" or "login".
     */
    public static function isReserved(string $slug): bool
    {
        /** @var list<string> $reserved */
        $reserved = config('teams.reserved', []);

        if (in_array($slug, $reserved, true)) {
            return true;
        }

        foreach (app('router')->getRoutes()->getRoutes() as $route) {
            $first = explode('/', trim($route->uri(), '/'))[0];

            if ($first === $slug) {
                return true;
            }
        }

        return false;
    }

    // @kit billing
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['trial_ends_at' => 'datetime'];
    }

    // @end
    /**
     * The logo's address, or null for initials.
     *
     * @return Attribute<string|null, never>
     */
    protected function logoUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->logo_path) {
                return null;
            }

            $url = Storage::disk('public')->url($this->logo_path);
            $app = rtrim((string) config('app.url'), '/');

            return $app !== '' && str_starts_with($url, $app.'/') ?
                substr($url, strlen($app)) :
                $url;
        });
    }

    /**
     * Keeps the old address for a while after a change, and frees it again if the team takes it back.
     */
    protected static function booted(): void
    {
        static::updating(function (Team $team): void {
            if ($team->isDirty('slug') && is_string($old = $team->getOriginal('slug'))) {
                TeamAddress::query()->where('slug', $team->slug)->delete();
                TeamAddress::query()
                    ->updateOrCreate(['slug' => $old], ['team_id' => $team->getKey()])
                    ->touch();
            }
        });

        static::deleted(function (Team $team): void {
            if ($team->logo_path) {
                Storage::disk('public')->delete($team->logo_path);
            }
        });
    }
}
