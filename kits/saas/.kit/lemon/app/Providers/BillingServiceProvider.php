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

        // The package answers Lemon Squeezy's webhook at /lemon-squeezy/webhook, and checks its signature once
        // LEMON_SQUEEZY_SIGNING_SECRET is in .env. Its events give the kit the invoices, seats and add-ons.
        Event::subscribe(KeepLemonSqueezyRecords::class);
    }
}
