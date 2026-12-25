<?php

namespace App\Billing\Webhooks;

use RuntimeException;
use Carbon\CarbonInterface;
use App\Models\WebhookEvent;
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
    /** What the kit follows on top of the events Cashier needs. `php artisan cashier:webhook` asks Stripe for both. */
    public const EVENTS = ['invoice.paid', 'invoice.payment_failed', 'checkout.session.completed', 'charge.refunded'];

    public function verify(Request $request): void
    {
        if (blank(config('cashier.webhook.secret'))) {
            $this->allowUnsigned('STRIPE_WEBHOOK_SECRET');

            return;
        }

        (new VerifyWebhookSignature)->handle($request, fn () => response(''));
    }

    public function id(Request $request): string
    {
        return $request->string('id')->value() ?: sha1($request->getContent());
    }

    public function type(Request $request): string
    {
        return $request->string('type')->value() ?: 'unknown';
    }

    public function occurredAt(Request $request): ?CarbonInterface
    {
        return $request->has('created') ? Carbon::createFromTimestamp($request->integer('created')) : null;
    }

    /**
     * Stripe's customer.
     */
    public function subject(Request $request): ?string
    {
        $about = $request->input('data.object.object') === 'customer' ? 'data.object.id' : 'data.object.customer';
        $customer = $request->input($about);

        return is_string($customer) ? $customer : null;
    }

    public function handle(WebhookEvent $event): void
    {
        $response = app(StripeWebhookController::class)->handleWebhook($this->requestFor($event));

        if ($response->getStatusCode() >= 400) {
            throw new RuntimeException("Stripe's event was not handled: {$response->getStatusCode()} {$response->getContent()}");
        }
    }
}
