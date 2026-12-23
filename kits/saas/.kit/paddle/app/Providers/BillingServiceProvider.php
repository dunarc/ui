<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Laravel\Paddle\Cashier;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use App\Http\Controllers\Billing\PaddleWebhookController;

/**
 * Sets up billing with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The kit adds Cashier's webhook route itself, below, so its own handler can answer Paddle.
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

        // Paddle's webhook. Like Cashier's own, it sits outside the web group, so it needs no CSRF token:
        // Paddle signs it instead, once PADDLE_WEBHOOK_SECRET is in .env.
        Route::prefix(config()->string('cashier.path', 'paddle'))
            ->name('cashier.')
            ->group(function () {
                Route::post('webhook', PaddleWebhookController::class)->name('webhook');
            });
    }
}
