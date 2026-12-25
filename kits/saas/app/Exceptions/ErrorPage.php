<?php

namespace App\Exceptions;

use Throwable;
use App\Models\User;
use Inertia\Inertia;
use App\Models\Project;
use Illuminate\Http\Request;
use App\Models\AccessRequest;
use App\Support\MaintenancePlan;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Context;
use App\Http\Middleware\HandleInertiaRequests;
use Symfony\Component\HttpFoundation\Response;

/**
 * Draws Laravel's error responses as the app's own pages.
 *
 * bootstrap/app.php sends every error response through render(). If the page itself cannot be
 * drawn, Laravel's plain views in resources/views/errors show instead.
 */
class ErrorPage
{
    /** The statuses with a page of their own, and the page in resources/js/pages that draws each. */
    public const PAGES = [
        403 => 'errors/Forbidden',
        404 => 'errors/NotFound',
        419 => 'errors/Expired',
        429 => 'errors/TooMany',
        500 => 'errors/ServerError',
        503 => 'errors/Maintenance',
    ];

    /** Letters that cannot be mistaken for one another when read out, for the reference. */
    private const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

    public static function render(Response $response, Throwable $exception, Request $request): Response
    {
        $status = $response->getStatusCode();
        $page = self::PAGES[$status] ?? null;

        if ($page === null || $request->expectsJson()) {
            return $response;
        }

        // While debugging, Laravel's own page says more about a server error.
        if ($status === 500 && config('app.debug')) {
            return $response;
        }

        try {
            self::shareForMenu($status, $request);

            $page = Inertia::render($page, [...self::shared($request), ...self::details($status, $exception, $request, $response)])
                ->toResponse($request)
                ->setStatusCode($status);

            if ($response->headers->has('Retry-After')) {
                $page->headers->set('Retry-After', $response->headers->get('Retry-After'));
            }

            return $page;
        } catch (Throwable) {
            return $response;
        }
    }

    /**
     * One reference per request, such as HAL-7F3K-2Q9D, written to the log with the error and shown
     * on the page, so a message from someone can be matched to the log.
     */
    public static function reference(): string
    {
        $reference = Context::getHidden('error_reference');

        if (is_string($reference)) {
            return $reference;
        }

        $prefix = strtoupper(substr((string) preg_replace('/[^A-Za-z]/', '', (string) config('app.name')), 0, 3)) ?: 'ERR';
        $reference = $prefix.'-'.self::letters(4).'-'.self::letters(4);

        Context::addHidden('error_reference', $reference);

        return $reference;
    }

    /**
     * What every error page shows. The app's middleware may not have run, such as during maintenance,
     * so this does not rely on the props it shares.
     *
     * @return array<string, mixed>
     */
    private static function shared(Request $request): array
    {
        $user = rescue(fn () => $request->user(), null, false);

        return [
            'name'   => config('app.name'),
            'email'  => $user?->email,
            'links'  => [
                'status'  => config('app.links.status'),
                'help'    => config('app.links.help'),
                'support' => config('app.links.support'),
            ],
        ];
    }

    /**
     * The 404 page searches the app and links into it, so it needs what every page shares. An address that is not
     * found before the app's middleware ran, such as a team or a project that does not exist, has none of it yet.
     */
    private static function shareForMenu(int $status, Request $request): void
    {
        if ($status === 404 && $request->user() && ! is_array(Inertia::getShared('auth'))) {
            Inertia::share(app(HandleInertiaRequests::class)->share($request));
        }
    }

    /** @return array<string, mixed> */
    private static function details(int $status, Throwable $exception, Request $request, Response $response): array
    {
        return match ($status) {
            403 => [
                'message' => self::message($exception),
                // @kit teams
                'access' => self::access($request),
                // @end
            ],
            404     => [
                'path'       => '/'.ltrim($request->path(), '/'),
                'suggestion' => self::suggestion($request),
            ],
            419     => ['minutes' => (int) config('session.lifetime')],
            429     => ['seconds' => max(1, (int) $response->headers->get('Retry-After', '60'))],
            500     => [
                'reference' => self::reference(),
                'at'        => now()->toIso8601String(),
            ],
            503     => ['plan' => MaintenancePlan::current()],
            default => [],
        };
    }

    // @kit teams
    /**
     * A project in their team that they cannot open, for "Ask for access". Asking again shows what was sent.
     *
     * @return array<string, mixed>|null
     */
    private static function access(Request $request): ?array
    {
        $project = $request->route('project');
        $user = $request->user();

        if (! $project instanceof Project || ! $user instanceof User || $user->can('view', $project)) {
            return null;
        }

        $owner = $project->owner;
        $asked = AccessRequest::query()
            ->where('project_id', $project->getKey())
            ->where('user_id', $user->id)
            ->first();

        return [
            'key'    => $project->key,
            'name'   => $project->name,
            'colour' => $project->colour,
            'team'   => $project->team->name,
            'owner'  => [
                'name'   => $owner->name,
                'avatar' => $owner->avatar_url,
            ],
            // Asked already: the page says so, with the note, until the owner answers.
            'asked'  => $asked !== null,
            'note'   => $asked?->note,
            'url'    => route('projects.access', $project->routeParameters()),
        ];
    }

    // @end
    /** A reason given with abort(403, '…') or a policy's message. Laravel's own wording is left out. */
    private static function message(Throwable $exception): ?string
    {
        $message = trim($exception->getMessage());

        return in_array($message, ['', 'Forbidden', 'This action is unauthorized.'], true) ?
            null :
            $message;
    }

    /** The closest address the app has, such as /overview for /overveiw. Only plain pages are offered. */
    private static function suggestion(Request $request): ?string
    {
        $path = trim($request->path(), '/');
        $best = null;
        $closest = 4;

        foreach (Route::getRoutes()->getRoutesByMethod()['GET'] ?? [] as $route) {
            $uri = trim($route->uri(), '/');

            if ($uri === '' || str_contains($uri, '{') || str_starts_with($uri, 'user/') || ! in_array('web', $route->gatherMiddleware(), true)) {
                continue;
            }

            $distance = levenshtein($path, $uri);

            if ($distance > 0 && $distance < $closest) {
                $best = $uri;
                $closest = $distance;
            }
        }

        return $best === null ? null : '/'.$best;
    }

    private static function letters(int $count): string
    {
        $out = '';

        for ($i = 0; $i < $count; $i++) {
            $out .= self::LETTERS[random_int(0, strlen(self::LETTERS) - 1)];
        }

        return $out;
    }
}
