<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\DuplicateProject;

class DuplicateController extends Controller
{
    public function store(Request $request, Project $project, DuplicateProject $duplicate): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        // @kit billing
        Limits::projects($user);
        // @end

        $copy = $duplicate->handle($project->load('milestones'), $user);

        return to_route('projects.show', $copy)->with('success', "{$copy->name} was made from {$project->key}.");
    }
}
