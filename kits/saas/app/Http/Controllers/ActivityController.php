<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Project;
use App\Models\Activity;
use App\Support\ProjectData;
use Illuminate\Http\Request;
use App\Support\ActivityList;

/**
 * What happened across every project, newest first: everything, mentions of the person, or their own, with filters
 * for kind, time, project and person.
 */
class ActivityController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $list = new ActivityList($user);
        $data = new ProjectData($user);
        $page = $list->page($request);
        $view = $request->string('view')->toString();

        return Inertia::render('Activity', [
            'view'    => in_array($view, ['mentions', 'mine'], true) ? $view : 'everything',
            'items'   => array_map(fn (Activity $activity): array => $data->activity($activity), $page->items()),
            'meta'    => ['shown' => $page->perPage(), 'total' => $page->total()],
            'views'   => $list->views(),
            'filters' => [
                'type'    => array_values((array) $request->input('type', [])),
                'when'    => $request->string('when')->toString() ?: null,
                'project' => array_values((array) $request->input('project', [])),
                'person'  => array_values((array) $request->input('person', [])),
            ],
            'options' => [
                'types'    => collect(ActivityList::TYPES)->map(fn (string $label, string $value): array => ['value' => $value, 'label' => $label])->values(),
                'periods'  => collect(ActivityList::PERIODS)->map(fn (string $label, int $days): array => ['value' => (string) $days, 'label' => $label])->values(),
                'projects' => Project::query()->visibleTo($user)->notArchived()->orderBy('name')->get()
                    ->map(fn (Project $project): array => ['value' => $project->key, 'label' => $project->name, 'color' => $project->colour])->values(),
                // Without teams, the only person is you. Teams add everyone in the workspace.
                'people' => [['value' => $user->id, 'label' => $user->name]],
            ],
            'week'    => $list->week(),
            'busiest' => $list->busiest(),
        ]);
    }
}
