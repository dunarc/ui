<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Webhooks\WebhookController;

/*
 * The webhooks in config/webhooks.php. They sit outside the web group, so they need no CSRF token or session:
 * each service signs its requests instead. BillingServiceProvider loads this file.
 */
foreach ((array) config('webhooks.sources') as $source => $webhook) {
    Route::post($webhook['path'], WebhookController::class)
        ->defaults('source', $source)
        ->name($webhook['route']);
}
