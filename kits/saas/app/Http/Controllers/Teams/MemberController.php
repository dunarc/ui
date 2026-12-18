<?php

namespace App\Http\Controllers\Teams;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Actions\Teams\RemoveMember;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use App\Actions\Teams\ChangeMemberRole;

/**
 * Settings › Members: someone's role, or taking them out of the team. Owners and admins only.
 */
class MemberController extends Controller
{
    public function update(Request $request, User $member, ChangeMemberRole $change): RedirectResponse
    {
        $team = $this->team($request, $member);
        $request->validate(['role' => ['required', Rule::enum(TeamRole::class)->only(TeamRole::assignable())]]);

        $change->handle($team, $member, $request->enum('role', TeamRole::class) ?? TeamRole::Member);

        return back()->with('success', "{$member->name} is now a{$this->article($request)} {$request->enum('role', TeamRole::class)?->label()}.");
    }

    /**
     * The projects they own go to the person picked in "Give them to".
     */
    public function destroy(Request $request, User $member, RemoveMember $remove): RedirectResponse
    {
        $team = $this->team($request, $member);
        $heir = $this->heir($request, $team, $member);

        $remove->handle($team, $member, $heir);

        return back()->with('success', "{$member->name} was removed from {$team->name}.");
    }

    /**
     * The team, when the member is in it and is not its owner, and the person asking runs it.
     */
    private function team(Request $request, User $member): Team
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();

        Gate::authorize('update', $team);
        abort_if($member->roleIn($team) === null, 404);
        abort_if($member->owns($team), 403, 'The owner keeps their role until they give the team to someone else.');

        return $team;
    }

    private function heir(Request $request, Team $team, User $member): User
    {
        $request->validate(['give_to' => ['nullable', 'integer']]);
        $heir = $request->filled('give_to') ? $team->members()->whereKey($request->integer('give_to'))->first() : $team->owner();

        abort_if($heir === null || $heir->is($member), 422, 'Pick someone who stays in the team.');

        return $heir;
    }

    private function article(Request $request): string
    {
        return $request->enum('role', TeamRole::class) === TeamRole::Admin ? 'n' : '';
    }
}
