<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Event;
use LemonSqueezy\Laravel\LemonSqueezy;
use Illuminate\Support\ServiceProvider;
use App\Listeners\KeepLemonSqueezyRecords;

/**
 * Sets up billing with Lemon Squeezy's Laravel package. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The kit has its own copies of the package's tables, with a quantity for seats.
        LemonSqueezy::ignoreMigrations();

        // The kit adds the webhook route itself, in boot(), so its webhook inbox can answer Lemon Squeezy.
        LemonSqueezy::ignoreRoutes();
    }

    public function boot(): void
    {
        $payer = User::class;
        // @kit teams
        // The team pays, rather than the person.
        $payer = Team::class;
        // @end

        // Each new payer tries the trial plan, while config/billing.php has trial days.
        $payer::created(function ($payer): void {
            $payer->startTrial();
        });

        // Lemon Squeezy's webhook, from config/webhooks.php: each event is kept and answered at once, then the
        // package handles it on the queue. Its events give the kit the invoices, seats and add-ons.
        $this->loadRoutesFrom(base_path('routes/webhooks.php'));
        Event::subscribe(KeepLemonSqueezyRecords::class);
    }
}
