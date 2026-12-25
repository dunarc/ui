<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use Illuminate\Support\Str;
use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\ArchiveProject;
use App\Actions\Projects\RestoreProject;
use App\Actions\Projects\ChangeProjectStatus;
use App\Http\Requests\Projects\BulkProjectsRequest;
use App\Http\Requests\Projects\RestoreProjectsRequest;

class BulkController extends Controller
{
    /**
     * One change for every project picked in the selection bar. Only the person's own projects change.
     */
    public function store(BulkProjectsRequest $request, ChangeProjectStatus $changeStatus, ArchiveProject $archive): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $action = $request->string('action')->toString();
        $projects = Project::query()
            ->visibleTo($user)
            ->whereIn('id', $request->array('ids'))
            ->get();
        $count = $projects->count();
        $named = $count.' '.Str::plural('project', $count);

        foreach ($projects as $project) {
            match ($action) {
                'status'    => $changeStatus->handle($project, $user, ProjectStatus::from($request->string('status')->toString())),
                'due'       => $project->update(['due_on' => $request->input('due_on')]),
                'archive'   => $archive->handle($project, $user),
                'unarchive' => $archive->handle($project, $user, archive: false),
                default     => $project->delete(),
            };
        }

        $ids = $projects->modelKeys();

        return match ($action) {
            'delete'  => back()->with('undo', [
                'message' => "{$named} deleted",
                'url'     => route('projects.bulk.restore'),
                'method'  => 'post',
                'data'    => ['ids' => $ids],
            ]),
            'archive' => back()->with('undo', [
                'message' => "{$named} archived",
                'url'     => route('projects.bulk'),
                'method'  => 'post',
                'data'    => [
                    'ids'    => $ids,
                    'action' => 'unarchive',
                ],
            ]),
            default   => back()->with('success', "{$named} changed."),
        };
    }

    /**
     * Undo after deleting several: they come back together.
     */
    public function restore(RestoreProjectsRequest $request, RestoreProject $restore): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $projects = Project::onlyTrashed()
            ->visibleTo($user)
            ->whereIn('id', $request->array('ids'))
            ->get();
        // @kit billing
        Limits::projects($user, $projects->count());
        // @end
        $projects->each(fn (Project $project) => $restore->handle($project, $user));

        return back();
    }
}
