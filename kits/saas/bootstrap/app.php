<?php

use Illuminate\Http\Request;
use App\Exceptions\ErrorPage;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Foundation\Application;
use App\Http\Middleware\SetCurrentTeam;
use App\Http\Middleware\SignOutSuspended;
use App\Http\Middleware\HandleImpersonation;
use App\Http\Middleware\HandleInertiaRequests;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // The theme toggle keeps light or dark in this cookie, so the page starts in the right mode.
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        // "Email me when it's back" works while the app is down. The page has no session then, so no CSRF token either.
        $middleware->preventRequestsDuringMaintenance(except: ['maintenance/notify']);
        $middleware->validateCsrfTokens(except: ['maintenance/notify']);

        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
        // @kit admin

        // Someone an admin suspended is signed out on their next request.
        $middleware->web(append: [SignOutSuspended::class]);

        // An admin signed in as someone is limited, and signed back in when the time is up.
        $middleware->web(append: [HandleImpersonation::class]);
        // @end

        // alias() replaces the list each time, so the names are gathered first.
        $aliases = [];
        // @kit teams
        // Opens the team in the address before a project in it is looked up.
        $aliases['team'] = SetCurrentTeam::class;
        $middleware->prependToPriorityList(before: SubstituteBindings::class, prepend: SetCurrentTeam::class);
        // @end
        // @kit admin
        // /admin is for the people in the admins table.
        $aliases['admin'] = EnsureAdmin::class;
        // @end
        $middleware->alias($aliases);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // The log entry carries the reference the 500 page shows.
        $exceptions->context(fn () => ['reference' => ErrorPage::reference()]);

        // 403, 404, 419, 429, 500 and 503 show the app's own pages, from resources/js/pages/errors.
        $exceptions->respond(fn (Response $response, Throwable $exception, Request $request) => ErrorPage::render($response, $exception, $request));
    })
    ->create();
