<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Laravel\Cashier\Cashier;
use Illuminate\Support\ServiceProvider;

/**
 * Sets up Laravel Cashier for Stripe. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $payer = User::class;
        // @kit teams
        // The team pays, so Stripe's customer is the team rather than the person.
        $payer = Team::class;
        // @end

        Cashier::useCustomerModel($payer);

        // Each new payer tries the trial plan, while config/billing.php has trial days.
        $payer::created(function ($payer): void {
            $payer->startTrial();
        });
    }
}
