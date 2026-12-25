<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Laravel\Paddle\Cashier;
use Illuminate\Support\ServiceProvider;

/**
 * Sets up billing with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The kit adds the webhook route itself, below, so its webhook inbox can answer Paddle.
        Cashier::ignoreRoutes();
    }

    public function boot(): void
    {
        $payer = User::class;
        // @kit teams
        // The team pays, rather than the person.
        $payer = Team::class;
        // @end

        // A plan whose payment failed keeps going while Paddle tries again. It ends after the last try.
        Cashier::keepPastDueSubscriptionsActive();

        // Each new payer tries the trial plan, while config/billing.php has trial days.
        $payer::created(function ($payer): void {
            $payer->startTrial();
        });
        // @kit admin

        // A deleted payer stops paying, and the owner admin's revenue counts it on that day.
        $payer::deleting(function ($payer): void {
            $payer->endPlanChanges();
        });
        // @end
    }
}
