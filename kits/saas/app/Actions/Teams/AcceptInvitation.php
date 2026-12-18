<?php

namespace App\Actions\Teams;

use App\Models\User;
use App\Models\TeamInvitation;
use Illuminate\Support\Facades\DB;
use App\Notifications\MemberJoined;
use Illuminate\Support\Facades\Notification;

/**
 * Puts someone in the team they were invited to and opens it. The link reached their inbox, so their email is confirmed too.
 */
class AcceptInvitation
{
    public function handle(TeamInvitation $invitation, User $user): void
    {
        $team = $invitation->team;

        DB::transaction(function () use ($invitation, $team, $user): void {
            if (! $team->hasMember($user)) {
                $team->members()->attach($user, ['role' => $invitation->role->value]);
            }

            $invitation->forceFill(['accepted_at' => now()])->save();
        });

        if (! $user->hasVerifiedEmail() && strtolower($user->email) === strtolower($invitation->email)) {
            $user->markEmailAsVerified();
        }

        $user->forgetTeamRoles();
        $user->switchTeam($team);

        // Owners and admins hear about it, as Settings › Notifications chooses.
        Notification::send($team->runners()->reject(fn (User $runner) => $runner->is($user)), new MemberJoined($team, $user, $invitation->role));
    }
}
