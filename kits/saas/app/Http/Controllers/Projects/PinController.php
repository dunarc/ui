<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

class PinController extends Controller
{
    /**
     * Pins it to the side menu, under Pinned.
     */
    public function store(Request $request, Project $project): RedirectResponse
    {
        $this->user($request)->pinnedProjects()->syncWithoutDetaching([$project->id]);

        return back();
    }

    public function destroy(Request $request, Project $project): RedirectResponse
    {
        $this->user($request)->pinnedProjects()->detach($project->id);

        return back();
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
