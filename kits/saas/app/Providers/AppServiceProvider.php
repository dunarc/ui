<?php

namespace App\Providers;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(app()->isProduction());

        // The sign-up form lists these same rules as they are typed.
        Password::defaults(fn () => app()->isProduction()
            ? Password::min(12)->mixedCase()->numbers()->symbols()->uncompromised()
            : Password::min(8));
        // @kit webhooks

        // The webhooks in config/webhooks.php, outside the web group: they have no session or CSRF token.
        $this->loadRoutesFrom(base_path('routes/webhooks.php'));
        // @end
        // @kit billing

        // Who sees and changes billing: the team's owners and admins, or the person who pays without teams.
        Gate::define('manage-billing', function (User $user): bool {
            $allowed = true;
            // @kit teams
            $allowed = $user->currentTeam !== null && $user->runs($user->currentTeam);
            // @end

            return $allowed;
        });
        // @end
    }
}
