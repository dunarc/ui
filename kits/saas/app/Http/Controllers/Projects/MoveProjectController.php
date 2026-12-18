<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Actions\Projects\MoveProject;
use Illuminate\Http\RedirectResponse;

/**
 * "Move to another team…". Only teams where the person can make projects are offered: all of theirs.
 */
class MoveProjectController extends Controller
{
    public function store(Request $request, Project $project, MoveProject $move): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $request->validate(['team' => ['required', 'string']], ['team.required' => 'Pick a team.']);

        $to = $user->teams()->where('slug', $request->string('team')->toString())->first();
        abort_if($to === null || $to->is($project->team), 422, 'Pick another team of yours.');

        $from = $project->key;
        $move->handle($project, $to, $user);

        return to_route('projects.show', ['team' => $to->slug, 'project' => $project->key])
            ->with('success', "{$from} moved to {$to->name} and is {$project->key} now.");
    }
}
