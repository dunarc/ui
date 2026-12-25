<?php

namespace App\Http\Controllers\Teams;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\TeamInvitation;
use App\Actions\Teams\InviteMembers;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Teams\InviteMembersRequest;

/**
 * Settings › Members › Invite people, and the invites waiting to be taken.
 */
class TeamInvitationController extends Controller
{
    public function store(InviteMembersRequest $request, InviteMembers $invite): RedirectResponse
    {
        $team = $this->team($request);
        /** @var User $user */
        $user = $request->user();
        /** @var list<string> $emails */
        $emails = $request->validated('emails');

        $result = $invite->handle($team, $user, $emails, $request->enum('role', TeamRole::class) ?? TeamRole::Member);
        $sent = count($result['sent']);
        $message = $sent === 0 ?
            'Everyone on the list is already in the team.' :
            'Invite'.($sent === 1 ? '' : 's')." sent to {$sent} ".Str::plural('person', $sent).'.';

        if ($sent > 0 && $result['members'] !== []) {
            $message .= ' '.implode(', ', $result['members']).' '.(count($result['members']) === 1 ? 'is' : 'are').' already in the team.';
        }

        return back()->with($sent === 0 ? 'info' : 'success', $message);
    }

    /**
     * A new link, which works for another week. The one before stops working.
     */
    public function resend(Request $request, TeamInvitation $invitation, InviteMembers $invite): RedirectResponse
    {
        $this->find($request, $invitation);
        /** @var User $user */
        $user = $request->user();

        $invite->resend($invitation, $user);

        return back()->with('success', "Invite sent again to {$invitation->email}.");
    }

    public function destroy(Request $request, TeamInvitation $invitation): RedirectResponse
    {
        $this->find($request, $invitation);

        $invitation->forceFill(['cancelled_at' => now()])->save();

        return back()->with('success', "The invite to {$invitation->email} was cancelled.");
    }

    private function team(Request $request): Team
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();
        Gate::authorize('update', $team);

        return $team;
    }

    private function find(Request $request, TeamInvitation $invitation): void
    {
        $team = $this->team($request);

        abort_unless($invitation->team()->is($team) && $invitation->accepted_at === null && $invitation->cancelled_at === null, 404);
    }
}
