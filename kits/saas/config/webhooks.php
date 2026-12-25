<?php

use App\Billing\Webhooks\StripeWebhooks;

return [

    /*
    |--------------------------------------------------------------------------
    | Webhook Sources
    |--------------------------------------------------------------------------
    |
    | Where each service's webhook arrives. Every event is checked, kept in
    | the webhook_events table and answered at once. A queued job handles
    | it after that, so a slow moment never makes the service wait or send
    | the event again.
    |
    | To take webhooks from a service, add an entry whose handler extends
    | App\Webhooks\WebhookHandler, then set the same path in the service's
    | own settings, after your app's URL.
    |
    | "headers" lists the request headers to keep with each event, to look
    | into a problem. Use ["*"] for all of them. Headers that can hold a
    | password, such as Authorization and Cookie, are never kept.
    |
    */

    'sources' => [
        // @kit billing:stripe
        'stripe' => [
            'path'    => 'stripe/webhook',
            'route'   => 'cashier.webhook',
            'handler' => StripeWebhooks::class,
            'headers' => [],
        ],
        // @end
    ],

    /*
    |--------------------------------------------------------------------------
    | Keeping Events
    |--------------------------------------------------------------------------
    |
    | The days a handled event is kept before model:prune removes it. Failed
    | events stay until they are replayed. Leave it empty to keep them all.
    |
    */

    'delete_after_days' => env('WEBHOOKS_DELETE_AFTER_DAYS', 90),

    /*
    |--------------------------------------------------------------------------
    | Queue
    |--------------------------------------------------------------------------
    |
    | The queue the events are handled on. Leave it empty to use the default
    | queue of your queue connection.
    |
    */

    'queue' => env('WEBHOOKS_QUEUE'),

    /*
    |--------------------------------------------------------------------------
    | Retries
    |--------------------------------------------------------------------------
    |
    | How many times an event is tried before it counts as failed, and the
    | seconds to wait before each new try. A failed event can be handled
    | again with php artisan app:webhooks:replay --failed.
    |
    */

    'tries'   => 5,
    'backoff' => [10, 60, 300, 900],

];
