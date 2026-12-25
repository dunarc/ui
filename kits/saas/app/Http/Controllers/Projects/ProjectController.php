<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use App\Billing\Limits;
use App\Models\Project;
use App\Models\Activity;
use App\Support\Mentions;
use App\Support\TeamData;
use App\Models\ProjectFile;
use App\Enums\ProjectStatus;
use App\Support\ProjectData;
use App\Support\ProjectList;
use Illuminate\Http\Request;
use App\Support\ActivityList;
use App\Enums\ProjectVisibility;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Projects\CreateProject;
use App\Actions\Projects\UpdateProject;
use App\Actions\Projects\ChangeProjectPeople;
use App\Http\Requests\Projects\SaveProjectRequest;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class ProjectController extends Controller
{
    /**
     * The list or the board, with the views above them. An account with no projects gets the empty page.
     */
    public function index(Request $request): Response
    {
        $user = $this->user($request);
        $list = ProjectList::fromRequest($request, $user);
        $data = new ProjectData($user);
        $board = $list->query['mode'] === 'board';

        $page = $board ?
            null :
            $list->projects()->paginate($list->query['per_page'])->withQueryString();

        return Inertia::render('projects/Index', [
            'query'    => [...$list->query, 'page' => $page?->currentPage() ?? 1],
            'projects' => $page ? [
                'data' => array_map($data->row(...), $page->items()),
                'meta' => [
                    'current_page' => $page->currentPage(),
                    'last_page'    => $page->lastPage(),
                    'per_page'     => $page->perPage(),
                    'total'        => $page->total(),
                ],
            ] : null,
            // Every matching project, in columns by status. A very long list stays on the List view.
            'board'    => $board ?
                $list->projects()->limit(300)->get()->map($data->row(...))->all() :
                null,
            'views'    => $list->views(),
            'saveable' => $list->toSave() !== [] && ! ProjectList::isSaved($list->query['view']),
            'areas'    => self::areas($user),
            'statuses' => ProjectStatus::options(),
            'empty'    => ! Project::query()->visibleTo($user)->exists(),
            'keepDays' => (int) config('projects.keep_deleted_days'),
        ]);
    }

    /**
     * From the New project dialog. With "Create another" on, the dialog stays open for the next one.
     */
    public function store(SaveProjectRequest $request, CreateProject $create): RedirectResponse
    {
        /** @var array{name: string, description?: string|null, status: string, area?: string|null, starts_on?: string|null, due_on?: string|null} $fields */
        $fields = $request->validated();
        // @kit billing
        Limits::projects($this->user($request));
        // @end
        $project = $create->handle($this->user($request), $fields);
        // @kit teams
        $this->savePeople($request, $project);
        // @end

        if ($request->boolean('another')) {
            return back()->with('success', "{$project->name} was created.");
        }

        return to_route('projects.show', $project)->with('success', "{$project->name} was created.");
    }

    /**
     * The project's page. A deleted one shows a page that offers to restore it, while it can be.
     */
    public function show(Request $request, Project $project): Response|HttpResponse
    {
        if ($project->trashed()) {
            return $this->gone($request, $project);
        }

        return $this->page($request, $project, 'overview');
    }

    /**
     * Every line of the project's history, newest first.
     */
    public function activity(Request $request, Project $project): Response
    {
        return $this->page($request, $project, 'activity');
    }

    /**
     * The Files tab. Its media library asks FileController for the files themselves.
     */
    public function files(Request $request, Project $project): Response
    {
        return $this->page($request, $project, 'files');
    }

    // @kit teams
    /**
     * The Members tab: who is on it, who asked to be, and who can see it.
     */
    public function members(Request $request, Project $project): Response
    {
        return $this->page($request, $project, 'members');
    }

    // @end
    public function edit(Request $request, Project $project): Response
    {
        $data = new ProjectData($this->user($request));

        return Inertia::render('projects/Edit', [
            'project'        => $data->detail($this->load($project)),
            'statuses'       => array_map(fn (ProjectStatus $status): array => [...$status->toDisplay(), 'note' => $status->note()], ProjectStatus::cases()),
            'areas'          => self::areas($this->user($request)),
            'descriptionMax' => SaveProjectRequest::DESCRIPTION_MAX,
            // @kit teams
            // The People section: everyone in the team, for the Owner and Members pickers.
            'people' => TeamData::people($project->team),
            // @end
        ]);
    }

    public function update(SaveProjectRequest $request, Project $project, UpdateProject $update): RedirectResponse
    {
        /** @var array{name: string, description?: string|null, status: string, area?: string|null, starts_on?: string|null, due_on?: string|null} $fields */
        $fields = $request->validated();
        $update->handle($project, $this->user($request), $fields);
        // @kit teams
        $this->savePeople($request, $project);
        // @end

        // The save bar says it is saved.
        return back();
    }

    /**
     * Deletes it, with Undo in a toast. It can be restored for the days in config/projects.php.
     */
    public function destroy(Request $request, Project $project): RedirectResponse
    {
        $project->delete();

        $undo = [
            'message' => "{$project->name} was deleted",
            'url'     => route('projects.restore', $project),
            'method'  => 'post',
        ];

        // From the list it stays on the list. From the project's own page it goes to the list.
        return ($request->boolean('stay') ? back() : to_route('projects.index'))->with('undo', $undo);
    }

    /**
     * The next key and colour, the areas in use and the statuses, for the New project dialog.
     */
    public function next(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $number = Project::nextNumber($user);

        return response()->json([
            'key'      => config('projects.prefix').'-'.$number,
            'colour'   => Project::colourFor($number),
            'areas'    => self::areas($user),
            'statuses' => ProjectStatus::options(),
            // @kit teams
            // The Owner and Members chips.
            'people' => $user->currentTeam ? TeamData::people($user->currentTeam) : [],
            // @end
        ]);
    }

    /**
     * The areas the account's projects use, for suggestions.
     *
     * @return list<string>
     */
    public static function areas(User $user): array
    {
        $areas = Project::query()
            ->visibleTo($user)
            ->whereNotNull('area')
            ->distinct()
            ->orderBy('area')
            ->get(['area'])
            ->map(fn (Project $project): string => $project->area ?? '')
            ->all();

        return array_values($areas);
    }

    private function page(Request $request, Project $project, string $tab): Response
    {
        $data = new ProjectData($this->user($request));
        $project = $this->load($project);
        $total = $project->activities()->count();

        $history = $project->activities()
            ->with(['project', 'user', 'comment.mentioned', 'files.project'])
            ->latest('created_at')
            ->latest('id');
        $list = new ActivityList($this->user($request), $project);
        // The Activity tab pages through its history by kind and order. The Overview shows the latest four.
        $items = $tab === 'activity' ? $list->page($request) : null;
        $type = $request->string('type')->toString();
        $latest = $project->activities()
            ->with(['project', 'user'])
            ->latest('created_at')
            ->latest('id')
            ->first();

        return Inertia::render('projects/Show', [
            'tab'        => $tab,
            'project'    => $data->detail($project),
            'milestones' => $project->milestones->map($data->milestone(...))->all(),
            'activity'   => [
                'total' => $total,
                'items' => array_map(
                    fn (Activity $activity): array => $data->activity($activity, named: false),
                    $items ? $items->items() : $history->limit(4)->get()->all(),
                ),
                'meta' => $items ? [
                    'shown' => $items->perPage(),
                    'total' => $items->total(),
                ] : null,
            ],
            // The Activity tab's segments, its sort, and the cards beside it.
            'history' => $tab === 'activity' ? [
                'type'   => in_array($type, array_keys(ActivityList::TYPES), true) ? $type : 'all',
                'sort'   => $request->string('sort')->toString() === 'oldest' ? 'oldest' : 'newest',
                'counts' => $list->counts(),
                'week'   => $list->week(),
                'people' => $list->people(),
            ] : null,
            'lastUpdate' => $data->lastUpdate($latest),
            'statuses'   => ProjectStatus::options(),
            'files'      => [
                'total'  => $project->files()->count(),
                'size'   => (int) $project->files()->sum('size'),
                // The latest few, for the Files card on the Overview tab.
                'recent' => $project->files()
                    ->with(['user', 'activity'])
                    ->latest()
                    ->latest('id')
                    ->limit(3)
                    ->get()
                    ->map(fn (ProjectFile $file): array => $data->file($file->setRelation('project', $project)))
                    ->all(),
                'maxMb' => (int) config('projects.files.max_mb'),
            ],
            // Who the comment box lists after @.
            'mentionable' => Mentions::forBox($project),
            // @kit teams
            // The Members tab, and its count.
            'members' => TeamData::project($project, $this->user($request)),
            // @end
        ]);
    }

    /**
     * "This project is not here any more", with Restore and a few projects to open instead.
     */
    private function gone(Request $request, Project $project): HttpResponse
    {
        $user = $this->user($request);
        $project->loadMissing('deletedBy');

        $page = Inertia::render('projects/Gone', [
            'project' => [
                'key'        => $project->key,
                'name'       => $project->name,
                'colour'     => $project->colour,
                'deletedBy'  => $project->deletedBy?->name,
                'deletedOn'  => $project->deleted_at?->setTimezone($user->timezone ?: config('app.timezone'))
                    ->format('M j'),
                'deletedAgo' => $project->deleted_at?->diffForHumans(),
                'daysLeft'   => $project->daysLeftToRestore(),
            ],
            'others' => Project::query()
                ->visibleTo($user)
                ->notArchived()
                ->latest('updated_at')
                ->limit(3)
                ->get()
                ->map(fn (Project $other): array => [
                    'key'    => $other->key,
                    'name'   => $other->name,
                    'colour' => $other->colour,
                ])
                ->all(),
        ]);

        return $page->toResponse($request)->setStatusCode(404);
    }

    // @kit teams
    /**
     * The People section of the edit page, or the chips of the New project dialog. Only people in the team are kept,
     * and only someone who can delete the project gives it a new owner.
     */
    private function savePeople(SaveProjectRequest $request, Project $project): void
    {
        $people = app(ChangeProjectPeople::class);
        $team = $project->team->members()
            ->pluck('users.id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        if ($request->has('members')) {
            $people->syncMembers($project, array_values(array_intersect(array_map(intval(...), $request->array('members')), $team)));
        }

        // After the members, so an owner who hands it on stays on it.
        $owner = $request->integer('owner_id');
        $canHandOver = $this->user($request)->can('delete', $project);

        if ($request->has('owner_id') && in_array($owner, $team, true) && $canHandOver) {
            $people->changeOwner($project, User::query()->findOrFail($owner));
        }

        if ($request->has('visibility')) {
            $people->changeVisibility($project, $request->enum('visibility', ProjectVisibility::class) ?? ProjectVisibility::Team);
        }
    }

    // @end
    private function load(Project $project): Project
    {
        return $project->load(['owner', 'milestones'])->loadCount([
            'activities',
            'milestones',
            'milestones as completed_milestones_count' => fn ($milestones) => $milestones->whereNotNull('completed_at'),
        ]);
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
