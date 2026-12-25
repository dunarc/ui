<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Billing\CardController;
use App\Http\Controllers\Billing\PlanController;
use App\Http\Controllers\Billing\AddOnController;
use App\Http\Controllers\Billing\InvoiceController;
use App\Http\Controllers\Billing\PaymentController;
use App\Http\Controllers\Billing\CheckoutController;
use App\Http\Controllers\Billing\SubscriptionController;
use App\Http\Controllers\Billing\BillingDetailsController;

// Plans, Checkout and Payment done, and what Settings › Billing changes. Owners and admins only, or the person
// who pays without teams. routes/web.php loads this file inside the group for signed-in people. Stripe's webhook
// is in app/Providers/BillingServiceProvider.php.
Route::prefix('billing')
    ->name('billing.')
    ->group(function () {
        Route::get('plans', [PlanController::class, 'index'])->name('plans');

        Route::get('checkout', [CheckoutController::class, 'show'])->name('checkout');
        Route::get('checkout/preview', [CheckoutController::class, 'preview'])
            ->middleware('throttle:60,1')
            ->name('checkout.preview');
        Route::post('checkout', [CheckoutController::class, 'store'])
            ->middleware('throttle:10,1')
            ->name('checkout.store');
        Route::get('done', [CheckoutController::class, 'done'])->name('done');

        Route::get('subscription/preview', [SubscriptionController::class, 'preview'])
            ->middleware('throttle:60,1')
            ->name('subscription.preview');
        Route::put('subscription', [SubscriptionController::class, 'update'])
            ->middleware('throttle:10,1')
            ->name('subscription.update');
        Route::delete('subscription', [SubscriptionController::class, 'destroy'])
            ->name('subscription.destroy');
        Route::post('subscription/resume', [SubscriptionController::class, 'resume'])
            ->name('subscription.resume');

        Route::post('add-ons/{addOn}', [AddOnController::class, 'store'])
            ->middleware('throttle:10,1')
            ->name('add-ons.store');
        Route::put('details', [BillingDetailsController::class, 'update'])->name('details.update');
        Route::get('card', CardController::class)->name('card');

        Route::post('payment', [PaymentController::class, 'store'])
            ->middleware('throttle:6,1')
            ->name('payment.retry');
        Route::get('payment', [PaymentController::class, 'show'])->name('payment.elsewhere');

        Route::get('invoices/{invoice}', [InvoiceController::class, 'show'])
            ->whereNumber('invoice')
            ->name('invoices.show');
    });
