<?php

namespace App\Support\Admin;

use App\Models\Team;
use App\Models\User;
use App\Models\WebhookEvent;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * What every admin page shows around itself: the counts in the side menu, Needs a look, the system card and the
 * admin's own card. EnsureAdmin shares it as the `admin` prop.
 */
final class AdminFrame
{
    /**
     * @return array<string, mixed>
     */
    public static function for(User $admin): array
    {
        $counts = ['users' => User::query()->count()];
        // @kit teams
        $counts['teams'] = Team::query()->count();
        // @end

        $needs = ['unconfirmed' => User::query()->whereNull('email_verified_at')->count()];
        // @kit billing
        $payers = User::query();
        // @kit teams
        $payers = Team::query();
        // @end
        $needs['failed'] = Revenue::failed()->count();
        $needs['trials'] = $payers->whereBetween('trial_ends_at', [now(), now()->addDays(7)])->count();
        // @end

        // /overview is the overview, or with teams the team they had open last, so no team is needed in the address.
        $back = url('overview');

        return [
            'me'     => [
                'name'   => $admin->name,
                'avatar' => $admin->avatar_url,
                'role'   => $admin->admin?->isOwner() ? 'App owner' : 'Admin',
            ],
            'back'   => $back,
            'counts' => $counts,
            'needs'  => $needs,
            'system' => self::system(),
        ];
    }

    /**
     * Jobs waiting in the database queue, failed jobs, and the last deploy from APP_DEPLOYED_AT. Each is null when
     * the app can't tell, such as with Redis for the queue.
     *
     * @return array{waiting: int|null, failed: int|null, deployedAt: string|null}
     */
    private static function system(): array
    {
        $queue = config('queue.connections.'.config('queue.default'));
        $waiting = null;

        if (is_array($queue) && ($queue['driver'] ?? null) === 'database') {
            $waiting = DB::connection($queue['connection'] ?? null)->table($queue['table'] ?? 'jobs')->count();
        }

        $failed = null;

        if (in_array(config('queue.failed.driver'), ['database', 'database-uuids'], true)) {
            $failed = DB::connection(config('queue.failed.database'))
                ->table(config('queue.failed.table', 'failed_jobs'))
                ->count();
        }

        $deployed = config('app.deployed_at');
        $system = [
            'waiting'    => $waiting,
            'failed'     => $failed,
            'deployedAt' => is_string($deployed) && $deployed !== '' ? Carbon::parse($deployed)->toIso8601String() : null,
            'webhooks'   => null,
        ];
        // @kit webhooks
        // Webhook events that ran out of tries, to replay with php artisan app:webhooks:replay --failed.
        $system['webhooks'] = WebhookEvent::query()->failed()->count();
        // @end

        return $system;
    }
}
