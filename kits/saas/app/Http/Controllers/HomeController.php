<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Teams\CreateTeam;
use Illuminate\Http\RedirectResponse;

/**
 * Where signing in lands: the overview of the team they had open last. Someone left with no team gets a new one.
 */
class HomeController extends Controller
{
    public function __invoke(Request $request, CreateTeam $create): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $team = $user->homeTeam() ?? $create->personal($user);

        // A message for the page, such as after signing up, waits for it.
        $request->session()->reflash();

        return to_route('overview', ['team' => $team->slug, ...$request->query()]);
    }
}
