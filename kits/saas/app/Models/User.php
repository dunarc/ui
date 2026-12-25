<?php

namespace App\Models;

use App\Enums\Theme;
use App\Enums\Motion;
use App\Enums\Density;
use App\Enums\TeamRole;
use App\Enums\DailySummary;
use Illuminate\Support\Carbon;
use App\Enums\NotificationTopic;
use App\Billing\Concerns\Billable;
use Database\Factories\UserFactory;
use Illuminate\Support\Facades\Storage;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Collection;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * @property string|null $avatar_path
 * @property string|null $job_title
 * @property string|null $phone
 * @property string|null $timezone
 * @property string|null $pending_email
 * @property Carbon|null $password_changed_at
 * @property Carbon|null $two_factor_confirmed_at
 * @property array<string, array<string, mixed>>|null $preferences
 * @property-read string|null $avatar_url
 */
#[Guarded(['id'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'])]
class User extends Authenticatable implements MustVerifyEmail
{
    // @kit billing
    // @kit !teams
    use Billable;

    // @end
    // @end
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;
    // @kit teams

    /**
     * Their role in each team asked about during this request.
     *
     * @var array<int|string, TeamRole|null>
     */
    private array $teamRoles = [];

    /**
     * The teams they are in, with their role on the pivot.
     *
     * @return BelongsToMany<Team, $this, Membership, 'membership'>
     */
    public function teams(): BelongsToMany
    {
        return $this->belongsToMany(Team::class)
            ->using(Membership::class)
            ->as('membership')
            ->withPivot('role')
            ->withTimestamps()
            ->orderBy('teams.name');
    }
    // @kit billing

    /**
     * The teams with nobody else in them, which go with the account when it is deleted.
     *
     * @return Collection<int, Team>
     */
    public function teamsAlone(): Collection
    {
        return $this->teams()->has('members', '=', 1)->get();
    }
    // @end

    /**
     * The projects they are a member of, besides the ones they own.
     *
     * @return BelongsToMany<Project, $this>
     */
    public function joinedProjects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'project_members')->withTimestamps();
    }

    /**
     * The team they have open. Pages carry its address, and signing in goes back to it.
     *
     * @return BelongsTo<Team, $this>
     */
    public function currentTeam(): BelongsTo
    {
        return $this->belongsTo(Team::class, 'current_team_id');
    }

    /**
     * The team open in this request, for the pages under a team's address.
     */
    public function currentTeamOrFail(): Team
    {
        return $this->currentTeam ?? abort(404);
    }

    /**
     * Their role in a team, or null when they are not in it.
     */
    public function roleIn(Team $team): ?TeamRole
    {
        if (! array_key_exists($team->getKey(), $this->teamRoles)) {
            $this->teamRoles[$team->getKey()] = $team->roleOf($this);
        }

        return $this->teamRoles[$team->getKey()];
    }

    /**
     * Owner or admin of the team.
     */
    public function runs(Team $team): bool
    {
        return $this->roleIn($team)?->runsTeam() ?? false;
    }

    public function owns(Team $team): bool
    {
        return $this->roleIn($team) === TeamRole::Owner;
    }

    /**
     * Opens a team, so the next page they land on after signing in is in it.
     */
    public function switchTeam(Team $team): void
    {
        $this->forceFill(['current_team_id' => $team->getKey()])->saveQuietly();
        $this->setRelation('currentTeam', $team);
    }

    /**
     * Forgets the roles looked up so far, after one changes.
     */
    public function forgetTeamRoles(): void
    {
        $this->teamRoles = [];
    }

    /**
     * The team to open: the one they had open if they are still in it, or else the first of theirs.
     */
    public function homeTeam(): ?Team
    {
        $current = $this->currentTeam;

        if ($current && $this->roleIn($current)) {
            return $current;
        }

        $first = $this->teams()->first();

        if ($first) {
            $this->switchTeam($first);
        }

        return $first;
    }
    // @end

    /**
     * The projects they pinned to the side menu, latest first.
     *
     * @return BelongsToMany<Project, $this>
     */
    public function pinnedProjects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'pinned_projects')
            ->withTimestamps()
            ->latest('pinned_projects.created_at');
    }

    /**
     * The views of the projects list they saved.
     *
     * @return HasMany<ProjectView, $this>
     */
    public function projectViews(): HasMany
    {
        return $this->hasMany(ProjectView::class)->oldest('id');
    }
    // @kit admin

    /**
     * Their place in the owner admin, when they are an admin.
     *
     * @return HasOne<Admin, $this>
     */
    public function admin(): HasOne
    {
        return $this->hasOne(Admin::class);
    }

    /**
     * The suspension that keeps them out, when an admin suspended them.
     *
     * @return HasOne<Suspension, $this>
     */
    public function suspension(): HasOne
    {
        return $this->hasOne(Suspension::class);
    }

    /**
     * What admins noted about them, newest first.
     *
     * @return HasMany<AdminNote, $this>
     */
    public function adminNotes(): HasMany
    {
        return $this->hasMany(AdminNote::class)->latest('id');
    }
    // @end

    /**
     * Whether they chose a password. Someone who only signed in with Google or GitHub has a random one they cannot use.
     */
    public function hasPassword(): bool
    {
        return $this->password_changed_at !== null;
    }

    /**
     * Whether two-factor sign-in is on. Fortify keeps a secret from the moment setup starts, so the confirmation is what counts.
     */
    public function hasTwoFactor(): bool
    {
        return filled($this->two_factor_secret) && $this->two_factor_confirmed_at !== null;
    }
    // @kit admin

    /**
     * Whether they can open the owner admin.
     */
    public function isAdmin(): bool
    {
        return $this->admin !== null;
    }

    /**
     * Whether an admin suspended them.
     */
    public function isSuspended(): bool
    {
        return $this->suspension !== null;
    }
    // @end

    /**
     * Theme, accent, motion and density, with the defaults filled in.
     *
     * @return array{theme: string, accent: string|null, motion: string, density: string}
     */
    public function appearance(): array
    {
        $saved = $this->preferences['appearance'] ?? [];

        return [
            'theme'   => (Theme::tryFrom($saved['theme'] ?? '') ?? Theme::System)->value,
            'accent'  => is_string($saved['accent'] ?? null) ? $saved['accent'] : null,
            'motion'  => (Motion::tryFrom($saved['motion'] ?? '') ?? Motion::Subtle)->value,
            'density' => (Density::tryFrom($saved['density'] ?? '') ?? Density::Comfortable)->value,
        ];
    }

    /**
     * What reaches them, and where, with the defaults filled in.
     *
     * @return array{topics: array<string, array{email: bool, app: bool}>, summary: string, quiet: bool}
     */
    public function notificationChoices(): array
    {
        $saved = $this->preferences['notifications'] ?? [];
        $topics = [];

        foreach (NotificationTopic::cases() as $topic) {
            $choice = $saved['topics'][$topic->value] ?? [];
            $defaults = $topic->defaults();

            $topics[$topic->value] = [
                'email' => (bool) ($choice['email'] ?? $defaults['email']),
                'app'   => (bool) ($choice['app'] ?? $defaults['app']),
            ];
        }

        return [
            'topics'  => $topics,
            'summary' => (DailySummary::tryFrom($saved['summary'] ?? '') ?? DailySummary::Off)->value,
            'quiet'   => (bool) ($saved['quiet'] ?? false),
        ];
    }

    /**
     * Whether they want this topic by email, or in the app.
     */
    public function wantsNotification(NotificationTopic $topic, string $channel): bool
    {
        return $this->notificationChoices()['topics'][$topic->value][$channel] ?? false;
    }

    /**
     * The profile photo's address, or null for initials.
     *
     * @return Attribute<string|null, never>
     */
    protected function avatarUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->avatar_path) {
                return null;
            }

            $url = Storage::disk('public')->url($this->avatar_path);
            $app = rtrim((string) config('app.url'), '/');

            // A photo on this app's own disk keeps only its path, so it shows at any address the app is opened at,
            // such as 127.0.0.1 while APP_URL says localhost. A photo on S3 or a CDN keeps its full address.
            return $app !== '' && str_starts_with($url, $app.'/') ?
                substr($url, strlen($app)) :
                $url;
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at'       => 'datetime',
            'password'                => 'hashed',
            'password_changed_at'     => 'datetime',
            'two_factor_confirmed_at' => 'datetime',
            'preferences'             => 'array',
            // @kit billing
            'trial_ends_at' => 'datetime',
            // @end
        ];
    }
}
