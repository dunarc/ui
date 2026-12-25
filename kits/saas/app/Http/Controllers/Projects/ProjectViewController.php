<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Models\ProjectView;
use App\Support\ProjectList;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Projects\SaveProjectViewRequest;

class ProjectViewController extends Controller
{
    /**
     * Saves the open search, filters and order as a view, and opens it.
     */
    public function store(SaveProjectViewRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $view = $user->projectViews()->create([
            'name'  => $request->string('name')->toString(),
            'query' => ProjectList::fromRequest($request, $user)->toSave(),
        ]);

        return to_route('projects.index', ['view' => $view->id])->with('success', "{$view->name} was saved.");
    }

    public function destroy(ProjectView $view): RedirectResponse
    {
        $view->delete();

        return to_route('projects.index')->with('success', "{$view->name} was removed.");
    }
}
