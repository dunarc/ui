<?php

namespace App\Actions\Webhooks;

use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use App\Webhooks\WebhookHandler;

class StoreWebhookEvent
{
    /** Headers that can hold a password or a session, which are never kept. */
    private const SECRET_HEADERS = [
        'authorization', 'proxy-authorization', 'cookie', 'php-auth-user', 'php-auth-pw', 'php-auth-digest',
    ];

    /**
     * Keeps an event a service sent, once. Returns null when it was already kept, as a service sends an event again
     * when it is not sure it arrived.
     */
    public function handle(string $source, WebhookHandler $handler, Request $request): ?WebhookEvent
    {
        $key = [
            'source'   => $source,
            'event_id' => $handler->id($request),
        ];
        $values = [
            'type'        => $handler->type($request),
            'subject'     => $handler->subject($request),
            'payload'     => $handler->payload($request),
            'headers'     => $this->headers($source, $handler, $request),
            'occurred_at' => $handler->occurredAt($request),
        ];

        $event = WebhookEvent::query()->createOrFirst($key, $values);

        return $event->wasRecentlyCreated ? $event : null;
    }

    /**
     * The headers config/webhooks.php asks to keep for this source, without any that hold a secret.
     *
     * @return array<string, string>|null
     */
    private function headers(string $source, WebhookHandler $handler, Request $request): ?array
    {
        $wanted = array_map(strtolower(...), (array) config("webhooks.sources.{$source}.headers", []));

        if ($wanted === []) {
            return null;
        }

        $secret = array_map(strtolower(...), [...self::SECRET_HEADERS, ...$handler->secretHeaders()]);
        $kept = [];

        foreach ($request->headers->all() as $name => $values) {
            if ((in_array('*', $wanted, true) || in_array($name, $wanted, true)) && ! in_array($name, $secret, true)) {
                $kept[$name] = implode(', ', $values);
            }
        }

        return $kept;
    }
}
