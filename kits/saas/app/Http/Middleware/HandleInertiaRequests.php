<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Models\Project;
use Inertia\Middleware;
use App\Support\TeamData;
use Illuminate\Http\Request;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * What every page gets. Only the fields a page shows, never a whole model.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        /** @var User|null $user */
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id'     => $user->id,
                    'name'   => $user->name,
                    'email'  => $user->email,
                    'avatar' => $user->avatar_url,
                    // Settings › Appearance. The page applies it before it shows, in app.blade.php.
                    'appearance' => $user->appearance(),
                ] : null,
            ],
            // @kit teams
            // The team switcher, and the count beside Members.
            'team' => fn () => $user?->currentTeam ? TeamData::switcher($user, $user->currentTeam) : null,
            // @end
            // The sidebar opens as it was left. XSidebar saves this cookie.
            'sidebarOpen' => $request->cookie('sidebar_state', 'true') === 'true',
            // The side menu's count beside Projects, and the projects pinned under it.
            'menu' => fn () => $user ? [
                'projects' => Project::query()->visibleTo($user)->notArchived()->count(),
                'pinned'   => $user->pinnedProjects()->notArchived()->limit(8)->get(['projects.id', 'number', 'name', 'colour'])
                    ->map(fn (Project $project): array => ['key' => $project->key, 'name' => $project->name, 'colour' => $project->colour])
                    ->all(),
            ] : null,
            // The bell's latest notifications. Only loaded for someone signed in.
            'notifications' => fn () => $user
                ? $user->notifications()->latest()->limit(20)->get(['id', 'data', 'read_at', 'created_at'])
                : [],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info'    => $request->session()->get('info'),
                // A toast with Undo, such as after deleting a project: its message, and the request that takes it back.
                'undo' => $request->session()->get('undo'),
            ],
        ];
    }
}
