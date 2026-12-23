<?php

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use Laravel\Cashier\Cashier;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Laravel\Cashier\Http\Controllers\PaymentController;
use App\Http\Controllers\Billing\StripeWebhookController;

/**
 * Sets up Laravel Cashier for Stripe. The kit's other payment providers bring their own version of this file.
 */
class BillingServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The kit adds Cashier's routes itself, below, so its own webhook handler can answer Stripe.
        Cashier::ignoreRoutes();
    }

    public function boot(): void
    {
        $payer = User::class;
        // @kit teams
        // The team pays, so Stripe's customer is the team rather than the person.
        $payer = Team::class;
        // @end

        Cashier::useCustomerModel($payer);

        // A plan whose payment failed keeps going while Stripe tries again. It ends after the last try.
        Cashier::keepPastDueSubscriptionsActive();

        // Stripe Tax adds VAT or sales tax from the billing address, when config/billing.php turns it on.
        if (config()->boolean('billing.tax')) {
            Cashier::calculateTaxes();
        }

        // Each new payer tries the trial plan, while config/billing.php has trial days.
        $payer::created(function ($payer): void {
            $payer->startTrial();
        });

        // Stripe's webhook, and Cashier's page for a payment the bank asks to confirm. Like Cashier's own,
        // they sit outside the web group, so the webhook needs no CSRF token: Stripe signs it instead.
        Route::prefix(config()->string('cashier.path', 'stripe'))
            ->name('cashier.')
            ->group(function () {
                Route::get('payment/{id}', [PaymentController::class, 'show'])->name('payment');
                Route::post('webhook', [StripeWebhookController::class, 'handleWebhook'])->name('webhook');
            });
    }
}
