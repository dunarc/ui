<?php

use App\Billing\Webhooks\LemonSqueezyWebhooks;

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
    | Set the same path in Lemon Squeezy's webhook settings, after your app's
    | URL. To take webhooks from another service, add an entry whose handler
    | extends the class App\Webhooks\WebhookHandler.
    |
    */

    'sources' => [
        'lemon-squeezy' => [
            'path'    => 'lemon-squeezy/webhook',
            'route'   => 'lemon-squeezy.webhook',
            'handler' => LemonSqueezyWebhooks::class,
        ],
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
