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

        // Paddle's webhook, from config/webhooks.php: each event is kept and answered at once, then handled on the
        // queue. Paddle signs it, once PADDLE_WEBHOOK_SECRET is in .env.
        $this->loadRoutesFrom(base_path('routes/webhooks.php'));
    }
}
