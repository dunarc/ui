<?php

namespace App\Http\Controllers\Teams;

use App\Models\Team;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;

/**
 * Settings › General › Logo.
 */
class TeamLogoController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $team = $this->team($request);
        $request->validate(['logo' => ['required', 'image', 'mimes:webp,png,jpg,jpeg', 'max:5120', 'dimensions:min_width=128,min_height=128']]);

        $previous = $team->logo_path;
        $team->update(['logo_path' => $request->file('logo')?->store('logos', 'public')]);

        if ($previous) {
            Storage::disk('public')->delete($previous);
        }

        return back()->with('success', 'Logo saved.');
    }

    public function destroy(Request $request): RedirectResponse
    {
        $team = $this->team($request);

        if ($team->logo_path) {
            Storage::disk('public')->delete($team->logo_path);
            $team->update(['logo_path' => null]);
        }

        return back()->with('success', 'Logo removed.');
    }

    private function team(Request $request): Team
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->currentTeamOrFail();
        Gate::authorize('update', $team);

        return $team;
    }
}
