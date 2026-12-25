<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\ArchiveProject;

class ArchiveController extends Controller
{
    /**
     * Archives it, with Undo in a toast.
     */
    public function store(Request $request, Project $project, ArchiveProject $archive): RedirectResponse
    {
        $archive->handle($project, $this->user($request));

        return back()->with('undo', [
            'message' => "{$project->name} was archived",
            'url'     => route('projects.unarchive', $project),
            'method'  => 'delete',
        ]);
    }

    /**
     * Brings it back from the archive.
     */
    public function destroy(Request $request, Project $project, ArchiveProject $archive): RedirectResponse
    {
        $archive->handle($project, $this->user($request), archive: false);

        return back()->with('success', "{$project->name} is back in the list.");
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
