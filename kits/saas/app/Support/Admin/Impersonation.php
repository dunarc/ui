<?php

namespace App\Support\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/**
 * An admin signed in as someone, kept in the session: who the admin is, who they are signed in as, why, and until when.
 */
final readonly class Impersonation
{
    public const KEY = 'impersonation';

    /** The lengths the admin can pick, in minutes. */
    public const MINUTES = [15, 30, 60];

    public function __construct(
        public int|string $adminId,
        public int|string $userId,
        public string $reason,
        public Carbon $endsAt,
        public ?int $confirmedAt,
    ) {}

    public static function current(Request $request): ?self
    {
        $data = $request->hasSession() ? $request->session()->get(self::KEY) : null;

        if (! is_array($data)) {
            return null;
        }

        return new self(
            adminId: $data['admin'],
            userId: $data['user'],
            reason: $data['reason'],
            endsAt: Carbon::parse($data['ends_at']),
            confirmedAt: $data['confirmed_at'],
        );
    }

    /**
     * Why an admin can't sign in as someone, or null when they can.
     */
    public static function refusal(User $admin, User $user): ?string
    {
        return match (true) {
            $user->is($admin)                => 'You are already signed in as yourself.',
            $user->isAdmin()                 => 'You can\'t sign in as another admin.',
            $user->isSuspended()             => 'Lift the suspension first: a suspended account can\'t be signed in.',
            ! $user->hasVerifiedEmail()      => 'They haven\'t confirmed their email, so there is nothing to see yet.',
            default                          => null,
        };
    }

    /**
     * What the bar at the top shows.
     *
     * @return array{name: string, avatar: string|null, admin: array{name: string, avatar: string|null}, reason: string, secondsLeft: int}|null
     */
    public static function bar(Request $request): ?array
    {
        $current = self::current($request);
        $user = $request->user();
        $admin = $current ? User::query()->find($current->adminId) : null;

        if (! $current || ! $user instanceof User || ! $admin) {
            return null;
        }

        return [
            'name'   => $user->name,
            'avatar' => $user->avatar_url,
            'admin'  => [
                'name'   => $admin->name,
                'avatar' => $admin->avatar_url,
            ],
            'reason' => $current->reason,
            // Seconds rather than a time, so a browser whose clock is wrong counts down just the same.
            'secondsLeft' => max(0, (int) ceil(now()->diffInSeconds($current->endsAt)) + 1),
        ];
    }
}
