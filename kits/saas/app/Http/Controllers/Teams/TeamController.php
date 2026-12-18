<?php

namespace App\Http\Controllers\Teams;

use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Teams\CreateTeam;
use App\Actions\Teams\DeleteTeam;
use App\Actions\Teams\UpdateTeam;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Teams\SaveTeamRequest;

class TeamController extends Controller
{
    /**
     * "Create a team" in the switcher. The new team opens, with Settings › Members to invite people.
     */
    public function store(SaveTeamRequest $request, CreateTeam $create): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $team = $create->handle($user, $request->string('name')->toString(), $request->string('slug')->toString());

        if ($request->hasFile('logo')) {
            $team->update(['logo_path' => $request->file('logo')?->store('logos', 'public')]);
        }

        return to_route('settings.show', ['team' => $team->slug, 'section' => 'members'])->with('success', "{$team->name} is ready.");
    }

    /**
     * Settings › General: the name and the address. A new address moves the page there.
     */
    public function update(SaveTeamRequest $request, UpdateTeam $update): RedirectResponse
    {
        $team = $this->user($request)->currentTeamOrFail();
        Gate::authorize('update', $team);

        $update->handle($team, $request->string('name')->toString(), $request->string('slug')->toString());

        return to_route('settings.show', ['team' => $team->slug, 'section' => 'general'])->with('success', 'Team saved.');
    }

    /**
     * Delete the team, once its name is typed. The owner goes to another team of theirs next.
     */
    public function destroy(Request $request, DeleteTeam $delete): RedirectResponse
    {
        $user = $this->user($request);
        $team = $user->currentTeamOrFail();
        Gate::authorize('delete', $team);

        $request->validate(['name' => ['required', 'string', 'in:'.$team->name]], ['name.in' => 'Type the team\'s name as it is written.']);

        $name = $team->name;
        $delete->handle($team, $user);

        return redirect(config()->string('fortify.home'))->with('success', "{$name} was deleted.");
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
