<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\RestoreProject;

class RestoreController extends Controller
{
    /**
     * Brings back a deleted project, from Undo or from its own page.
     */
    public function store(Request $request, Project $project, RestoreProject $restore): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        // @kit billing
        Limits::projects($user);
        // @end

        $restore->handle($project, $user);

        return back()->with('success', "{$project->name} was restored.");
    }
}
