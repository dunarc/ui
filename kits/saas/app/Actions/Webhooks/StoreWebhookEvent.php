<?php

namespace App\Actions\Webhooks;

use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use App\Webhooks\WebhookHandler;

class StoreWebhookEvent
{
    /**
     * Keeps an event a service sent, once. Returns null when it was already kept, as a service sends an event again
     * when it is not sure it arrived.
     */
    public function handle(string $source, WebhookHandler $handler, Request $request): ?WebhookEvent
    {
        $body = $request->getContent();
        /** @var array<string, mixed> $payload */
        $payload = json_decode($body, true) ?: [];
        $key = [
            'source'   => $source,
            'event_id' => $handler->id($payload, $body),
        ];
        $values = [
            'type'        => $handler->type($payload),
            'customer'    => $handler->customer($payload),
            'payload'     => $payload,
            'occurred_at' => $handler->occurredAt($payload),
        ];

        $event = WebhookEvent::query()->createOrFirst($key, $values);

        return $event->wasRecentlyCreated ? $event : null;
    }
}
