<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Enums\ProjectVisibility;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\ChangeProjectPeople;
use App\Http\Requests\Projects\ProjectPersonRequest;
use App\Http\Requests\Projects\ProjectVisibilityRequest;

/**
 * The project's Members tab: who is on it, who owns it and who can see it.
 */
class ProjectMemberController extends Controller
{
    public function store(ProjectPersonRequest $request, Project $project, ChangeProjectPeople $people): RedirectResponse
    {
        $member = $this->teammate($request, $project, $request->integer('user_id'));

        $people->addMember($project, $member);

        return back()->with('success', "{$member->name} is on {$project->name}.");
    }

    public function destroy(Request $request, Project $project, User $member, ChangeProjectPeople $people): RedirectResponse
    {
        $people->removeMember($project, $member);

        return back()->with('success', "{$member->name} came off {$project->name}.");
    }

    /**
     * "Make project owner". The owner before stays on it.
     */
    public function owner(ProjectPersonRequest $request, Project $project, ChangeProjectPeople $people): RedirectResponse
    {
        $owner = $this->teammate($request, $project, $request->integer('user_id'));

        $people->changeOwner($project, $owner);

        return back()->with('success', "{$owner->name} owns {$project->name} now.");
    }

    public function visibility(ProjectVisibilityRequest $request, Project $project, ChangeProjectPeople $people): RedirectResponse
    {
        $people->changeVisibility($project, $request->enum('visibility', ProjectVisibility::class) ?? ProjectVisibility::Team);

        return back()->with('success', 'Saved.');
    }

    /**
     * Someone in the project's team. Nobody else can be on it.
     */
    private function teammate(Request $request, Project $project, int $id): User
    {
        $person = $project->team->members()->whereKey($id)->first();

        abort_if($person === null, 422, 'Pick someone in the team.');

        return $person;
    }
}
