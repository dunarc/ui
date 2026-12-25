<?php

namespace App\Actions\Teams;

use App\Models\Team;
use App\Models\User;
use App\Billing\Limits;
use App\Enums\TeamRole;
use App\Models\TeamInvitation;
use App\Notifications\InvitedToTeam;
use Illuminate\Support\Facades\Notification;

/**
 * Sends an invite to each address. Someone already invited gets a new link, and someone already in the team is left out.
 */
class InviteMembers
{
    /**
     * @param  list<string>  $emails
     * @return array{sent: list<string>, members: list<string>}
     */
    public function handle(Team $team, User $by, array $emails, TeamRole $role): array
    {
        $members = $team->members()
            ->whereIn('email', $emails)
            ->pluck('email')
            ->map(fn ($email): string => strtolower((string) $email))
            ->all();
        $members = array_values($members);
        $sent = [];
        // @kit billing
        Limits::role($team, $role);
        $waiting = $team->invitations()
            ->where('expires_at', '>', now())
            ->whereIn('email', array_map(strtolower(...), $emails))
            ->count();
        Limits::members($team, count($emails) - count($members) - $waiting);
        // @end

        foreach ($emails as $email) {
            if (in_array(strtolower($email), $members, true)) {
                continue;
            }

            $invitation = TeamInvitation::query()->firstOrNew([
                'team_id' => $team->getKey(),
                'email'   => strtolower($email),
            ]);
            $invitation->fill([
                'role'       => $role,
                'invited_by' => $by->id,
            ]);
            $this->send($invitation, $team, $by);
            $sent[] = $invitation->email;
        }

        return [
            'sent'    => $sent,
            'members' => $members,
        ];
    }

    /**
     * A new link for the same invite, from Resend.
     */
    public function resend(TeamInvitation $invitation, User $by): void
    {
        $this->send($invitation, $invitation->team, $by);
    }

    private function send(TeamInvitation $invitation, Team $team, User $by): void
    {
        $token = $invitation->renew();

        Notification::route('mail', $invitation->email)
            ->notify(new InvitedToTeam($team, $by, $invitation->role, $token));
    }
}
