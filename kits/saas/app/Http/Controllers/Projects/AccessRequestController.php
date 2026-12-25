<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Models\AccessRequest;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\AnswerAccessRequest;
use App\Http\Requests\Projects\AskForAccessRequest;

/**
 * "Ask for access" on a project someone cannot open, and Add or Decline from its Members tab or the bell.
 */
class AccessRequestController extends Controller
{
    public function store(AskForAccessRequest $request, Project $project, AnswerAccessRequest $answer): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_if($user->can('view', $project), 409);

        $access = AccessRequest::query()->firstOrCreate(
            [
                'project_id' => $project->getKey(),
                'user_id'    => $user->id,
            ],
            ['note' => $request->string('note')->trim()->toString() ?: null],
        );
        $answer->ask($access);

        return back();
    }

    public function update(Request $request, Project $project, AccessRequest $access, AnswerAccessRequest $answer): RedirectResponse
    {
        $this->belongs($access, $project);
        /** @var User $user */
        $user = $request->user();

        $answer->add($access, $user);

        return back()->with('success', "{$access->user->name} is on {$project->name}.");
    }

    public function destroy(Request $request, Project $project, AccessRequest $access, AnswerAccessRequest $answer): RedirectResponse
    {
        $this->belongs($access, $project);
        /** @var User $user */
        $user = $request->user();

        $answer->decline($access, $user);

        return back()->with('success', "{$access->user->name} was told.");
    }

    private function belongs(AccessRequest $access, Project $project): void
    {
        abort_unless($access->project()->is($project), 404);
    }
}
