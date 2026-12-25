<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\Team;
use App\Models\User;
use App\Models\TeamAddress;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\URL;
use App\Support\Admin\Impersonation;
use Symfony\Component\HttpFoundation\Response;

/**
 * Opens the team at the start of the address, such as /halcyon-studio/projects.
 *
 * A team someone is not in is not found, rather than forbidden, so its address says nothing about it.
 * An old address sends them to the new one. Links the app makes carry the team without being told.
 */
class SetCurrentTeam
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var User $user */
        $user = $request->user();
        $route = $request->route();
        $slug = $route instanceof Route ? $route->parameter('team') : null;
        abort_unless(is_string($slug), 404);

        $team = Team::query()->where('slug', $slug)->first();

        if ($team === null) {
            return $this->moved($request, $slug) ?? abort(404);
        }

        if ($user->roleIn($team) === null) {
            abort(404);
        }

        $switches = ! $user->currentTeam()->is($team);
        // @kit admin
        // An admin signed in as them looks around without changing the team they open next.
        $switches = $switches && Impersonation::current($request) === null;
        // @end

        if ($switches) {
            $user->switchTeam($team);
        }

        $user->setRelation('currentTeam', $team);

        URL::defaults(['team' => $team->slug]);

        // Controllers take the team from the signed-in person, so the address's part is not passed to them.
        $route->forgetParameter('team');

        return $next($request);
    }

    /**
     * The same page at the team's new address, when this one was its address until recently.
     */
    private function moved(Request $request, string $slug): ?Response
    {
        $old = TeamAddress::query()->with('team')->where('slug', $slug)->recent()->first();

        if ($old?->team === null || ! $request->isMethod('GET')) {
            return null;
        }

        $path = $old->team->slug.substr('/'.ltrim($request->path(), '/'), strlen('/'.$slug));
        $query = $request->getQueryString();

        return redirect('/'.$path.($query ? "?{$query}" : ''), 301);
    }
}
