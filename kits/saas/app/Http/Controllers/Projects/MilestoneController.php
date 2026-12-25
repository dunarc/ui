<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use App\Models\Milestone;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\SaveMilestone;
use App\Http\Requests\Projects\SaveMilestoneRequest;

class MilestoneController extends Controller
{
    /**
     * "Add a milestone, then press Enter".
     */
    public function store(SaveMilestoneRequest $request, Project $project, SaveMilestone $save): RedirectResponse
    {
        // @kit billing
        Limits::require($this->user($request), 'milestones', 'milestones');
        // @end
        $save->add($project, $this->user($request), $request->string('title')->toString(), $request->input('due_on'));

        return back();
    }

    /**
     * Ticks it off or back, or renames it.
     */
    public function update(SaveMilestoneRequest $request, Project $project, Milestone $milestone, SaveMilestone $save): RedirectResponse
    {
        // @kit billing
        Limits::require($this->user($request), 'milestones', 'milestones');
        // @end
        if ($request->has('title')) {
            $milestone->update(['title' => $request->string('title')->toString()]);
        }

        if ($request->has('done')) {
            $save->complete($milestone, $this->user($request), $request->boolean('done'));
        }

        return back();
    }

    public function destroy(Project $project, Milestone $milestone): RedirectResponse
    {
        $milestone->delete();

        return back();
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
