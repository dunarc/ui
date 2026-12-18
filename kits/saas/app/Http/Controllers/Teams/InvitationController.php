<?php

namespace App\Http\Controllers\Teams;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Models\TeamInvitation;
use App\Support\InvitationData;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Teams\AcceptInvitation;

/**
 * The link in an invite email. What it shows depends on who opens it:
 * the person it was sent to joins with one button, someone signed in as another account is told so,
 * and someone signed out signs in, or makes an account, and joins on the way.
 */
class InvitationController extends Controller
{
    public function show(Request $request, string $token): Response
    {
        $invitation = TeamInvitation::findByToken($token);
        /** @var User|null $user */
        $user = $request->user();
        $state = $this->state($invitation, $user);

        if ($invitation && $state !== 'used' && $invitation->isOpen()) {
            InvitationData::remember($token);
        }

        return Inertia::render('auth/Invite', [
            'state'      => $state,
            'token'      => $token,
            'invite'     => $invitation ? InvitationData::for($invitation) : null,
            'signedInAs' => $user?->email,
            'hasAccount' => $invitation !== null && User::query()->where('email', $invitation->email)->exists(),
        ]);
    }

    public function accept(Request $request, string $token, AcceptInvitation $accept): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $invitation = TeamInvitation::findByToken($token);

        if ($invitation === null || ! $invitation->isOpen() || ! InvitationData::belongsTo($invitation, $user)) {
            return to_route('invites.show', $token);
        }

        $accept->handle($invitation, $user);
        InvitationData::forget();

        return to_route('overview', ['team' => $invitation->team->slug])->with('success', "You joined {$invitation->team->name}.");
    }

    /**
     * join, other, sign-in, sign-up, used, expired, cancelled or unknown.
     */
    private function state(?TeamInvitation $invitation, ?User $user): string
    {
        return match (true) {
            $invitation === null                                                            => 'unknown',
            $invitation->accepted_at !== null, $user && $invitation->team->hasMember($user) => 'used',
            $invitation->cancelled_at !== null                                              => 'cancelled',
            $invitation->hasExpired()                                                       => 'expired',
            $user !== null                                                                  => InvitationData::belongsTo($invitation, $user) ? 'join' : 'other',
            default                                                                         => User::query()->where('email', $invitation->email)->exists() ? 'sign-in' : 'sign-up',
        };
    }
}
