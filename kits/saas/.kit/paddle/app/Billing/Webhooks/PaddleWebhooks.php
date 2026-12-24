<?php

namespace App\Billing\Webhooks;

use RuntimeException;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use App\Webhooks\WebhookHandler;
use App\Http\Controllers\Billing\PaddleWebhookController;
use Laravel\Paddle\Http\Middleware\VerifyWebhookSignature;

/**
 * Paddle's events, handled by the kit's PaddleWebhookController on top of Cashier's. Paddle's signature is only good
 * for a few seconds, so it is checked as the event arrives and never when it is replayed.
 */
class PaddleWebhooks extends WebhookHandler
{
    public function verify(Request $request): void
    {
        if (config('cashier.webhook_secret')) {
            (new VerifyWebhookSignature)->handle($request, fn () => response(''));
        }
    }

    public function id(array $payload, string $body): string
    {
        return (string) ($payload['event_id'] ?? sha1($body));
    }

    public function type(array $payload): string
    {
        return (string) ($payload['event_type'] ?? 'unknown');
    }

    public function occurredAt(array $payload): ?CarbonInterface
    {
        return isset($payload['occurred_at']) ? Carbon::parse((string) $payload['occurred_at']) : null;
    }

    public function customer(array $payload): ?string
    {
        $data = $payload['data'] ?? [];
        $id = (string) ($data['id'] ?? '');
        $customer = $data['customer_id'] ?? (str_starts_with($id, 'ctm_') ? $id : null);

        return is_string($customer) ? $customer : null;
    }

    public function handle(array $payload): void
    {
        $response = app(PaddleWebhookController::class)($this->request($payload));

        if ($response->getStatusCode() >= 400) {
            throw new RuntimeException("Paddle's event was not handled: {$response->getStatusCode()} {$response->getContent()}");
        }
    }
}
