<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Actions\Teams\CreateTeam;
use App\Support\Admin\AdminFrame;
use Symfony\Component\HttpFoundation\Response;

/**
 * Lets admins into /admin, once two-factor sign-in is on. Anyone else gets "not found", so the address says nothing
 * about the admin to them. routes/admin.php asks for the password again after this.
 */
class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var User $user */
        $user = $request->user();

        abort_unless($user->isAdmin(), 404);

        if (! $user->hasTwoFactor()) {
            $page = ['section' => 'security'];
            // @kit teams
            $page['team'] = ($user->homeTeam() ?? app(CreateTeam::class)->personal($user))->slug;
            // @end

            return to_route('settings.show', $page)->with('warning', 'Turn on two-factor sign-in to open the admin.');
        }

        Inertia::share('admin', fn () => AdminFrame::for($user));

        return $next($request);
    }
}
