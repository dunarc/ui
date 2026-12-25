<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Support\Admin\Impersonation;
use App\Actions\Admin\StopImpersonation;
use Symfony\Component\HttpFoundation\Response;

/**
 * While an admin is signed in as someone: ends it on time, and blocks what only that person should do. Payments,
 * deleting things, their password, two-factor, email and devices are theirs alone.
 */
class HandleImpersonation
{
    /** Route names that change nothing but who can sign in, or what is paid. */
    private const BLOCKED = [
        'billing.*', 'settings.password.*', 'settings.authenticator.*', 'settings.email.*', 'settings.devices.*',
        'settings.linked-accounts.*', 'settings.team.owner.*', 'two-factor.*', 'social.*', 'password.update',
        'invites.accept',
    ];

    /** Pages that only read, but show secrets. */
    private const SECRETS = ['two-factor.qr-code', 'two-factor.secret-key', 'two-factor.recovery-codes'];

    /** DELETE requests that only undo a preference. */
    private const HARMLESS = ['projects.unpin', 'projects.unarchive'];

    public function __construct(private StopImpersonation $stopImpersonation) {}

    public function handle(Request $request, Closure $next): Response
    {
        $impersonation = Impersonation::current($request);
        $user = $request->user();

        if ($impersonation === null) {
            return $next($request);
        }

        // Signed in as someone else now, so what the session remembers no longer applies.
        if (! $user instanceof User || (string) $user->getKey() !== (string) $impersonation->userId) {
            $request->session()->forget(Impersonation::KEY);

            return $next($request);
        }

        if ($request->routeIs('impersonation.stop')) {
            return $next($request);
        }

        // "Sign out" goes back to the admin: signing out would end that person's "remember me" everywhere.
        if ($impersonation->endsAt->isPast() || $request->routeIs('logout')) {
            return $this->leave($request, $impersonation, $user);
        }

        if ($this->isBlocked($request)) {
            return $this->refuse($request, $user);
        }

        return $next($request);
    }

    private function isBlocked(Request $request): bool
    {
        $name = $request->route()?->getName() ?? '';

        if ($request->isMethodSafe()) {
            return in_array($name, self::SECRETS, true) || Str::is('social.*', $name);
        }

        if ($name === 'projects.bulk') {
            return $request->input('action') === 'delete';
        }

        if ($request->isMethod('DELETE')) {
            return ! in_array($name, self::HARMLESS, true);
        }

        return Str::is(self::BLOCKED, $name);
    }

    private function leave(Request $request, Impersonation $impersonation, User $user): Response
    {
        $back = $this->stopImpersonation->handle($request, $impersonation);

        if (! $back) {
            return Inertia::location(route('login'));
        }

        $request->session()->flash('info', "You are no longer signed in as {$user->name}.");

        return Inertia::location(route('admin.users.show', $impersonation->userId));
    }

    private function refuse(Request $request, User $user): Response
    {
        $message = "You can't do that while signed in as {$user->name}.";

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['message' => $message], 403);
        }

        return back(303)->with('error', $message);
    }
}
