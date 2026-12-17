<?php

namespace App\Http\Middleware;

use Inertia\Middleware;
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
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id'    => $user->id,
                    'name'  => $user->name,
                    'email' => $user->email,
                ] : null,
            ],
            // The sidebar opens as it was left. XSidebar saves this cookie.
            'sidebarOpen' => $request->cookie('sidebar_state', 'true') === 'true',
            // The bell's latest notifications. Only loaded for someone signed in.
            'notifications' => fn () => $user
                ? $user->notifications()->latest()->limit(20)->get(['id', 'data', 'read_at', 'created_at'])
                : [],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info'    => $request->session()->get('info'),
            ],
        ];
    }
}
