<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\ServiceProvider;

/**
 * Sets up billing with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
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
    }
}
