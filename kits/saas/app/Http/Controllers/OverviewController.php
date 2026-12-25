<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Project;
use App\Support\Overview;
use Illuminate\Http\Request;
use Database\Seeders\DemoSeeder;

class OverviewController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $overview = (new Overview($user))->toArray();

        return Inertia::render('Overview', [
            ...$overview,
            'demo' => $this->demo($request, $user, (bool) $overview['hasProjects']),
        ]);
    }

    /**
     * The "Load demo data" card and the strip that removes it again, only while the app runs on your computer.
     *
     * @return array{card: bool, count: int, total: int, command: string}|null
     */
    private function demo(Request $request, User $user, bool $hasProjects): ?array
    {
        if (! config('demo.enabled')) {
            return null;
        }

        return [
            'card'    => ! $hasProjects && $request->cookie(DemoDataController::HIDDEN) === null,
            'count'   => Project::query()->visibleTo($user)->where('is_demo', true)->count(),
            'total'   => count(DemoSeeder::PROJECTS),
            'command' => 'php artisan app:demo:load --user='.$user->email,
        ];
    }
}
