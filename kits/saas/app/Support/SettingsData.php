<?php

namespace App\Support;

use stdClass;
use App\Models\User;
use App\Enums\DailySummary;
use App\Billing\BillingData;
use Illuminate\Http\Request;
use App\Enums\SettingsSection;
use App\Enums\NotificationTopic;
use Illuminate\Support\Facades\DB;
use App\Actions\Settings\DeleteAccount;

/**
 * What the settings dialog shows. Pages get it as the `settings` prop, only at a /settings address.
 */
final class SettingsData
{
    /**
     * @return array<string, mixed>
     */
    public static function for(Request $request, ?SettingsSection $section, string $from): array
    {
        /** @var User $user */
        $user = $request->user();
        $address = $request->getHost().'/settings/';
        // @kit teams
        $address = $request->getHost().'/'.$user->currentTeam?->slug.'/settings/';
        // @end

        return [
            // Empty at /settings: computers show the first section, phones the menu.
            'section'       => $section->value ?? '',
            'from'          => $from,
            'address'       => $address,
            'profile'       => self::profile($user),
            'security'      => self::security($request, $user),
            'notifications' => self::notifications($user),
            'appearance'    => $user->appearance(),
            // @kit teams
            // Team › General and Members, for the team in the address.
            'team'    => $user->currentTeam ? TeamData::general($user->currentTeam, $user) : null,
            'members' => $user->currentTeam ? TeamData::members($user->currentTeam, $user) : null,
            // @end
            // @kit billing
            // Settings › Billing, for owners and admins, or the person who pays without teams.
            'billing' => $user->can('manage-billing') ? BillingData::settings($user) : null,
            // @end
        ];
    }

    /**
     * Hashes a session's id, so the page can name a device without holding what would sign someone in as it.
     */
    public static function deviceKey(string $sessionId): string
    {
        return hash_hmac('sha256', $sessionId, (string) config('app.key'));
    }

    /**
     * @return array<string, mixed>
     */
    private static function profile(User $user): array
    {
        return [
            'name'         => $user->name,
            'email'        => $user->email,
            'verified'     => $user->hasVerifiedEmail(),
            'pendingEmail' => $user->pending_email,
            'jobTitle'     => $user->job_title,
            'phone'        => $user->phone,
            'timezone'     => $user->timezone,
            'avatar'       => $user->avatar_url,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function security(Request $request, User $user): array
    {
        return [
            'hasPassword'       => $user->hasPassword(),
            'passwordChangedAt' => $user->password_changed_at?->toIso8601String(),
            'passwordRules'     => PasswordRules::forForm(),
            'twoFactor'         => $user->hasTwoFactor(),
            'twoFactorSince'    => $user->two_factor_confirmed_at?->toIso8601String(),
            'recoveryCodes'     => $user->hasTwoFactor() ? count($user->recoveryCodes()) : 0,
            // How long a password check lasts, for "We will not ask again for 3 hours".
            'confirmHours' => max(1, intdiv((int) config('auth.password_timeout'), 3600)),
            'devices'      => self::devices($request, $user),
            // @kit billing
            'endsPlan' => DeleteAccount::endsPlan($user),
            // @end
            // @kit social
            'linkedAccounts' => LinkedAccounts::for($user),
            // @end
        ];
    }

    /**
     * Where they are signed in, newest first. Only the database session driver keeps this list.
     *
     * @return array<int, array<string, mixed>>|null
     */
    private static function devices(Request $request, User $user): ?array
    {
        if (config('session.driver') !== 'database') {
            return null;
        }

        $current = $request->session()->getId();

        return DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'))
            ->where('user_id', $user->getAuthIdentifier())
            ->orderByDesc('last_activity')
            ->get(['id', 'ip_address', 'user_agent', 'last_activity'])
            ->map(fn (stdClass $session): array => [
                ...Device::describe($session->user_agent),
                'key'        => self::deviceKey($session->id),
                'ip'         => $session->ip_address,
                'lastActive' => date(DATE_ATOM, (int) $session->last_activity),
                'current'    => $session->id === $current,
            ])
            ->sortByDesc('current')
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private static function notifications(User $user): array
    {
        $choices = $user->notificationChoices();

        return [
            'topics' => array_map(fn (NotificationTopic $topic): array => [
                'value' => $topic->value,
                'label' => $topic->label(),
                'note'  => $topic->note(),
                ...$choices['topics'][$topic->value],
                // For "Reset to default".
                'defaults' => $topic->defaults(),
            ], NotificationTopic::cases()),
            'summary'   => $choices['summary'],
            'summaries' => array_map(fn (DailySummary $summary): array => [
                'value' => $summary->value,
                'label' => $summary->label(),
            ], DailySummary::cases()),
            'quiet'     => $choices['quiet'],
        ];
    }
}
