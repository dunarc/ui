# Webhooks

Take events from other services in the SaaS starter kit. Each event is checked, kept in the database and handled on the queue, so none is lost when something goes wrong.

## Add webhooks

Payments bring webhooks with them. To have them without payments, add the feature:

```bash
npx dunarc@latest create my-app --kit saas --with webhooks
```

## How an event is handled

The app checks that the event really comes from the service, keeps it in the `webhook_events` table and answers at once. A job on the queue then does the work. If the service sends the same event twice, it is handled once.

Events about the same customer are handled one at a time, oldest first, so an old change never replaces a newer one.

When handling fails, it is tried 5 times, with longer waits in between. After that the event is marked as failed and kept until you replay it.

## Add a service

This example takes events from GitHub. Extend `app/Webhooks/WebhookHandler.php` with how the service signs its events, and what to do with each:

```php
<?php

namespace App\Webhooks;

use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class GitHubWebhooks extends WebhookHandler
{
    public function verify(Request $request): void
    {
        $secret = config('services.github.webhook_secret');

        if (blank($secret)) {
            $this->allowUnsigned('GITHUB_WEBHOOK_SECRET');

            return;
        }

        $expected = 'sha256='.hash_hmac('sha256', $request->getContent(), $secret);

        if (! hash_equals($expected, (string) $request->header('X-Hub-Signature-256'))) {
            throw new AccessDeniedHttpException('The signature is not right.');
        }
    }

    public function id(Request $request): string
    {
        return (string) $request->header('X-GitHub-Delivery');
    }

    public function type(Request $request): string
    {
        return (string) $request->header('X-GitHub-Event');
    }

    public function handle(WebhookEvent $event): void
    {
        if ($event->type === 'issues') {
            Log::info('An issue changed: '.$event->payload['issue']['title']);
        }
    }
}
```

Then add the service to `config/webhooks.php`:

```php
use App\Webhooks\GitHubWebhooks;

// ...

'sources' => [
    'github' => [
        'path'    => 'github/webhook',
        'route'   => 'github.webhook',
        'handler' => GitHubWebhooks::class,
        'headers' => [],
    ],
],
```

Put the secret in `.env` as `GITHUB_WEBHOOK_SECRET`, and read it in `config/services.php`, under `github`:

```php
'github' => [
    // ...
    'webhook_secret' => env('GITHUB_WEBHOOK_SECRET'),
],
```

Last, add the webhook at the service, with your app's address and the path you chose. For GitHub, choose `application/json` as the content type.

`allowUnsigned()` lets events in without a secret while you build. In production it refuses them, because anyone could send a made-up one.

## Replay an event

Fix the cause first, then handle every failed event again:

```bash
php artisan my-app:webhooks:replay --failed
```

To replay one, give its ID from the `webhook_events` table instead of `--failed`. The `error` column says what went wrong.

## Webhook settings

These are in `config/webhooks.php`:

| Setting | What it does |
| --- | --- |
| `sources` | The services, with the path and the handler of each |
| `delete_after_days` | Days to keep an event that was handled. The default is 90, and failed events always stay |
| `queue` | The queue to use, if not the default one |
| `tries` | How many times to try an event |
| `backoff` | The seconds to wait before each new try |

The `headers` of a source lists the request headers to keep with each event, to look into a problem. Headers that can hold a password, such as `Authorization` and `Cookie`, are never kept.
