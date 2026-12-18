<?php

namespace App\Listeners;

use App\Models\User;
use App\Support\InvitationData;
use Illuminate\Auth\Events\Login;
use App\Actions\Teams\AcceptInvitation;

/**
 * "Sign in and join" on an invite: once the person it was sent to is signed in, they join the team.
 */
class JoinInvitedTeam
{
    public function __construct(private AcceptInvitation $accept) {}

    public function handle(Login $event): void
    {
        $user = $event->user;
        $invitation = InvitationData::fromSession();

        if ($user instanceof User && $invitation && InvitationData::belongsTo($invitation, $user)) {
            $this->accept->handle($invitation, $user);
            InvitationData::forget();
        }
    }
}
