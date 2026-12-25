<?php

namespace App\Billing\Webhooks;

use RuntimeException;
use Carbon\CarbonInterface;
use App\Models\WebhookEvent;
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
        if (blank(config('cashier.webhook_secret'))) {
            $this->allowUnsigned('PADDLE_WEBHOOK_SECRET');

            return;
        }

        (new VerifyWebhookSignature)->handle($request, fn () => response(''));
    }

    public function id(Request $request): string
    {
        return $request->string('event_id')->value() ?: sha1($request->getContent());
    }

    public function type(Request $request): string
    {
        return $request->string('event_type')->value() ?: 'unknown';
    }

    public function occurredAt(Request $request): ?CarbonInterface
    {
        return $request->filled('occurred_at') ? Carbon::parse($request->string('occurred_at')->value()) : null;
    }

    /**
     * Paddle's customer.
     */
    public function subject(Request $request): ?string
    {
        $id = $request->string('data.id')->value();
        $customer = $request->input('data.customer_id') ?? (str_starts_with($id, 'ctm_') ? $id : null);

        return is_string($customer) ? $customer : null;
    }

    public function handle(WebhookEvent $event): void
    {
        $response = app(PaddleWebhookController::class)($this->requestFor($event));

        if ($response->getStatusCode() >= 400) {
            throw new RuntimeException("Paddle's event was not handled: {$response->getStatusCode()} {$response->getContent()}");
        }
    }
}
