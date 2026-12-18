<?php

namespace App\Support;

use App\Models\User;
use App\Models\TeamInvitation;

/**
 * An invite as its pages show it. The link's token waits in the session, so signing in or signing up can take the invite.
 */
final class InvitationData
{
    private const string KEY = 'invite';

    public static function remember(string $token): void
    {
        session()->put(self::KEY, $token);
    }

    /**
     * The invite whose link was opened last, if it can still be taken.
     */
    public static function fromSession(): ?TeamInvitation
    {
        $token = session()->get(self::KEY);
        $invitation = is_string($token) ? TeamInvitation::findByToken($token) : null;

        return $invitation?->isOpen() ? $invitation : null;
    }

    public static function forget(): void
    {
        session()->forget(self::KEY);
    }

    /**
     * The invite remembered in the session is for this person, so it is taken.
     */
    public static function belongsTo(TeamInvitation $invitation, User $user): bool
    {
        return strtolower($invitation->email) === strtolower($user->email);
    }

    /**
     * Who invited them, to what, as which role.
     *
     * @return array<string, mixed>
     */
    public static function for(TeamInvitation $invitation): array
    {
        $team = $invitation->team;
        $people = $team->members()->orderByPivot('created_at')->limit(3)->get();
        $count = $team->members()->count();

        return [
            'email'    => $invitation->email,
            'role'     => $invitation->role->label(),
            'inviter'  => $invitation->inviter ? ['name' => $invitation->inviter->name, 'avatar' => $invitation->inviter->avatar_url] : null,
            'team'     => ['name' => $team->name, 'slug' => $team->slug, 'logo' => $team->logo_url],
            'members'  => $count,
            'people'   => $people->map(fn (User $person): array => ['name' => $person->name, 'avatar' => $person->avatar_url])->all(),
            'projects' => $team->projects()->count(),
            'expires'  => $invitation->expires_at->toIso8601String(),
        ];
    }
}
