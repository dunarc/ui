<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Models\Project;
use Inertia\Middleware;
use App\Support\TeamData;
use App\Billing\BillingData;
use Illuminate\Http\Request;
use App\Support\Admin\Impersonation;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Notifications\DatabaseNotification;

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
                    // @kit admin
                    // Admins get a link to the owner admin in their menu.
                    'admin' => $user->isAdmin(),
                    // @end
                ] : null,
            ],
            // @kit admin
            // The bar over every page while an admin is signed in as them.
            'impersonating' => fn () => Impersonation::bar($request),
            // @end
            // @kit teams
            // The team switcher, and the count beside Members.
            'team' => fn () => $user?->currentTeam ?
                TeamData::switcher($user, $user->currentTeam) :
                null,
            // @end
            // @kit billing
            // The plan where they work, so pages can leave out what it does not include, such as milestones on Starter.
            'plan' => fn () => self::plan($user),
            // Whether they see Billing in the side menu, and a payment that failed, for the banner over every page.
            'billing' => fn () => $user ? [
                'manage' => $user->can('manage-billing'),
                'failed' => BillingData::failed($user),
            ] : null,
            // @end
            // The sidebar opens as it was left. XSidebar saves this cookie.
            'sidebarOpen' => $request->cookie('sidebar_state', 'true') === 'true',
            // The side menu's count beside Projects, and the projects pinned under it.
            'menu' => fn () => $user ? [
                'projects' => Project::query()->visibleTo($user)->notArchived()->count(),
                'pinned'   => $user->pinnedProjects()
                    ->notArchived()
                    ->limit(8)
                    ->get(['projects.id', 'number', 'name', 'colour'])
                    ->map(fn (Project $project): array => [
                        'key'    => $project->key,
                        'name'   => $project->name,
                        'colour' => $project->colour,
                    ])
                    ->all(),
            ] : null,
            // The bell's latest notifications. Only loaded for someone signed in.
            'notifications' => fn () => self::notifications($user),
            'flash'         => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info'    => $request->session()->get('info'),
                // A toast with Undo, such as after deleting a project: its message, and the request that takes it back.
                'undo' => $request->session()->get('undo'),
            ],
        ];
    }

    /**
     * The bell's latest notifications.
     *
     * @return Collection<int, DatabaseNotification>|array{}
     */
    private static function notifications(?User $user): Collection|array
    {
        if ($user === null) {
            return [];
        }

        return $user->notifications()
            ->latest()
            ->limit(20)
            ->get(['id', 'data', 'read_at', 'created_at']);
    }
    // @kit billing

    /**
     * @return array{key: string, name: string, allows: list<string>}|null
     */
    private static function plan(?User $user): ?array
    {
        $payer = $user;
        // @kit teams
        $payer = $user?->currentTeam;
        // @end

        return $payer?->plan()->toPage();
    }
    // @end
}
