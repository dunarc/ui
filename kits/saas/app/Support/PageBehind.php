<?php

namespace App\Support;

use Throwable;
use RuntimeException;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Routing\Router;
use Inertia\Response as InertiaResponse;

/**
 * Draws the page someone came from, so the settings dialog can open over it at its own address.
 * /settings/profile shows the page that was open before, or the overview when the link was opened on its own.
 */
final class PageBehind
{
    /**
     * Middleware a page behind may have. Its own middleware does not run, so a page that needs more, such as a password check, is not drawn.
     *
     * @var list<string>
     */
    private const array MIDDLEWARE = [
        'web',
        'auth',
        'verified',
        // @kit teams
        'team',
        // @end
    ];

    /**
     * Draws the page the dialog was opened from, or the one behind it before a reload, or else `$fallback`.
     * The page that was drawn is remembered for reloads.
     *
     * @return array{InertiaResponse, string} the page and its address
     */
    public static function render(Request $request, string $fallback): array
    {
        $saved = $request->session()->get('settings.from');
        $candidates = [$request->headers->get('referer'), is_string($saved) ? $saved : null];

        foreach ($candidates as $url) {
            if ($url && self::isBehind($request, $url) && ($response = self::run($request, $url))) {
                $request->session()->put('settings.from', $url);

                return [$response, $url];
            }
        }

        $response = self::run($request, $fallback) ?? throw new RuntimeException("The page at {$fallback} is not an Inertia page.");
        $request->session()->put('settings.from', $fallback);

        return [$response, $fallback];
    }

    /**
     * A page of this app that is not settings itself.
     */
    private static function isBehind(Request $request, string $url): bool
    {
        $parts = parse_url($url);

        if (($parts['host'] ?? null) !== $request->getHost()) {
            return false;
        }

        $path = trim($parts['path'] ?? '/', '/');
        // @kit teams
        // Pages of the team that is open, without its address in front.
        $team = $request->user()?->currentTeam?->slug;

        if ($team === null || ($path !== $team && ! str_starts_with($path, $team.'/'))) {
            return false;
        }

        $path = trim(substr($path, strlen($team)), '/');
        // @end

        return $path !== 'settings' && ! str_starts_with($path, 'settings/');
    }

    /**
     * Runs the page's controller as if it had been opened, and keeps its Inertia response.
     */
    private static function run(Request $request, string $url): ?InertiaResponse
    {
        $router = app(Router::class);
        $sub = Request::create($url, 'GET', [], $request->cookies->all(), [], $request->server->all());
        $sub->setLaravelSession($request->session());
        $sub->setUserResolver($request->getUserResolver());
        $previous = app('request');

        try {
            $route = $router->getRoutes()->match($sub);

            if ($route->isFallback || array_diff($route->gatherMiddleware(), self::MIDDLEWARE) !== []) {
                return null;
            }

            $sub->setRouteResolver(fn (): Route => $route);
            $route->bind($sub);
            // @kit teams
            // The team is open already. Controllers do not take it.
            $route->forgetParameter('team');
            // @end
            app()->instance('request', $sub);
            $router->substituteBindings($route);
            $router->substituteImplicitBindings($route);

            $response = $route->run();

            return $response instanceof InertiaResponse ? $response : null;
        } catch (Throwable) {
            return null;
        } finally {
            app()->instance('request', $previous);
        }
    }
}
