<?php

namespace App\Actions\Webhooks;

use Throwable;
use App\Models\WebhookEvent;
use App\Webhooks\WebhookHandler;

class HandleWebhookEvent
{
    /**
     * Hands a kept event to its service's handler. On failure the error is kept and thrown, so the job tries again.
     */
    public function handle(WebhookEvent $event): void
    {
        if ($event->isProcessed()) {
            return;
        }

        $event->increment('attempts');

        try {
            WebhookHandler::for($event->source)->handle($event->payload);
        } catch (Throwable $exception) {
            $event->forceFill(['error' => $exception->getMessage()])->save();

            throw $exception;
        }

        $event->forceFill([
            'processed_at' => now(),
            'failed_at'    => null,
            'error'        => null,
        ])->save();
    }
}
