<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\ChangeProjectStatus;
use App\Http\Requests\Projects\ChangeProjectStatusRequest;

class ProjectStatusController extends Controller
{
    /**
     * A new status from the board, the status menu or Mark as done.
     */
    public function update(ChangeProjectStatusRequest $request, Project $project, ChangeProjectStatus $change): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $change->handle($project, $user, ProjectStatus::from($request->string('status')->toString()));

        return back();
    }
}
