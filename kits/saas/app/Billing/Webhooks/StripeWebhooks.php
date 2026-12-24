<?php

namespace App\Billing\Webhooks;

use RuntimeException;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use App\Webhooks\WebhookHandler;
use App\Http\Controllers\Billing\StripeWebhookController;
use Laravel\Cashier\Http\Middleware\VerifyWebhookSignature;

/**
 * Stripe's events, handled by the kit's StripeWebhookController on top of Cashier's.
 */
class StripeWebhooks extends WebhookHandler
{
    public function verify(Request $request): void
    {
        if (config('cashier.webhook.secret')) {
            (new VerifyWebhookSignature)->handle($request, fn () => response(''));
        }
    }

    public function id(array $payload, string $body): string
    {
        return (string) ($payload['id'] ?? sha1($body));
    }

    public function type(array $payload): string
    {
        return (string) ($payload['type'] ?? 'unknown');
    }

    public function occurredAt(array $payload): ?CarbonInterface
    {
        return isset($payload['created']) ? Carbon::createFromTimestamp((int) $payload['created']) : null;
    }

    public function customer(array $payload): ?string
    {
        $object = $payload['data']['object'] ?? [];
        $customer = ($object['object'] ?? null) === 'customer' ? ($object['id'] ?? null) : ($object['customer'] ?? null);

        return is_string($customer) ? $customer : null;
    }

    public function handle(array $payload): void
    {
        $response = app(StripeWebhookController::class)->handleWebhook($this->request($payload));

        if ($response->getStatusCode() >= 400) {
            throw new RuntimeException("Stripe's event was not handled: {$response->getStatusCode()} {$response->getContent()}");
        }
    }
}
