<?php

namespace App\Billing\Webhooks;

use RuntimeException;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use App\Webhooks\WebhookHandler;
use LemonSqueezy\Laravel\Http\Controllers\WebhookController;
use LemonSqueezy\Laravel\Http\Middleware\VerifyWebhookSignature;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * Lemon Squeezy's events, handled by its package, whose events App\Listeners\KeepLemonSqueezyRecords follows.
 * Lemon Squeezy gives an event no id of its own, so the same body counts as the same event.
 */
class LemonSqueezyWebhooks extends WebhookHandler
{
    public function verify(Request $request): void
    {
        if (! config('lemon-squeezy.signing_secret')) {
            return;
        }

        if (! is_string($request->header('x-signature'))) {
            throw new AccessDeniedHttpException('Invalid webhook signature.');
        }

        (new VerifyWebhookSignature)->handle($request, fn () => response(''));
    }

    public function id(array $payload, string $body): string
    {
        return sha1($body);
    }

    public function type(array $payload): string
    {
        return (string) ($payload['meta']['event_name'] ?? 'unknown');
    }

    public function occurredAt(array $payload): ?CarbonInterface
    {
        $attributes = $payload['data']['attributes'] ?? [];
        $at = $attributes['updated_at'] ?? $attributes['created_at'] ?? null;

        return is_string($at) ? Carbon::parse($at) : null;
    }

    public function customer(array $payload): ?string
    {
        $customer = $payload['data']['attributes']['customer_id'] ?? null;

        return $customer !== null ? (string) $customer : null;
    }

    /**
     * The package answers a failure with an error response instead of throwing, so the response decides.
     */
    public function handle(array $payload): void
    {
        $response = app(WebhookController::class)($this->request($payload));

        if ($response->getStatusCode() >= 400) {
            throw new RuntimeException("Lemon Squeezy's event was not handled: {$response->getStatusCode()} {$response->getContent()}");
        }
    }
}
