<?php

namespace App\Http\Controllers\Billing;

use App\Models\Team;
use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use Stripe\PaymentIntent;
use Illuminate\Support\Str;
use Laravel\Cashier\Cashier;
use Illuminate\Support\Carbon;
use App\Billing\BillingInvoice;
use App\Notifications\PaymentFailed;
use Stripe\Exception\ApiErrorException;
use Symfony\Component\HttpFoundation\Response;
use Laravel\Cashier\Http\Controllers\WebhookController;

/**
 * Stripe's webhook. Cashier keeps the subscription in step; this adds what the kit shows: invoices, the renewal
 * date, add-ons paid on Stripe's page, and a note to owners and admins when a payment fails.
 */
class StripeWebhookController extends WebhookController
{
    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleCustomerSubscriptionCreated(array $payload): Response
    {
        $response = parent::handleCustomerSubscriptionCreated($payload);
        $this->keepRenewalInStep($payload);
        $this->keepCardInStep($payload);

        return $response;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleCustomerSubscriptionUpdated(array $payload): Response
    {
        $response = parent::handleCustomerSubscriptionUpdated($payload);
        $this->keepRenewalInStep($payload);
        $this->keepCardInStep($payload);

        return $response;
    }
    // @kit admin

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleCustomerSubscriptionDeleted(array $payload): Response
    {
        $response = parent::handleCustomerSubscriptionDeleted($payload);
        $payer = User::query()->where('stripe_id', $payload['data']['object']['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $payload['data']['object']['customer'] ?? '')->first();
        // @end
        $payer?->recordPlanChange();

        return $response;
    }
    // @end

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleInvoicePaid(array $payload): Response
    {
        $invoice = $payload['data']['object'];
        $payer = User::query()->where('stripe_id', $invoice['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $invoice['customer'] ?? '')->first();
        // @end

        $payer?->recordInvoice([
            ...self::invoiceFields($invoice),
            'status'          => 'paid',
            'amount'          => (int) ($invoice['amount_paid'] ?? 0),
            'next_attempt_at' => null,
            'paid_at'         => Carbon::createFromTimestamp($invoice['status_transitions']['paid_at'] ?? time()),
        ]);

        return $this->successMethod();
    }

    /**
     * Stripe tries again on its own. Owners and admins hear of the first failure and of the last one.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleInvoicePaymentFailed(array $payload): Response
    {
        $invoice = $payload['data']['object'];
        $payer = User::query()->where('stripe_id', $invoice['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $invoice['customer'] ?? '')->first();
        // @end
        $next = $invoice['next_payment_attempt'] ?? null;
        $attempts = (int) ($invoice['attempt_count'] ?? 1);

        if ($payer === null) {
            return $this->successMethod();
        }

        $record = $payer->recordInvoice([
            ...self::invoiceFields($invoice),
            'status'          => 'failed',
            'amount'          => (int) ($invoice['amount_due'] ?? 0),
            'attempts'        => $attempts,
            'next_attempt_at' => is_int($next) ? Carbon::createFromTimestamp($next) : null,
            // @kit admin
            'failure'         => $payer->paysLocally() ? null : self::failureOf((string) $invoice['id']),
            // @end
        ]);

        // The owners and admins of the team, or the person who pays.
        $told = [$payer];
        $page = ['section' => 'billing'];
        // @kit teams
        $told = $payer->runners()->all();
        $page = [
            'team'    => $payer->slug,
            'section' => 'billing',
        ];
        // @end
        $url = route('settings.show', $page);

        if ($attempts === 1 || $next === null) {
            foreach ($told as $person) {
                $person->notify(new PaymentFailed($payer->name, $payer->plan()->name(), $record, $url));
            }
        }

        return $this->successMethod();
    }

    /**
     * An add-on paid with another card on Stripe's page. Its kind and number came along as metadata.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleCheckoutSessionCompleted(array $payload): Response
    {
        $session = $payload['data']['object'];
        $addOn = AddOn::find((string) ($session['metadata']['add_on'] ?? ''));
        $quantity = max(1, (int) ($session['metadata']['quantity'] ?? 1));
        $payer = User::query()->where('stripe_id', $session['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $session['customer'] ?? '')->first();
        // @end

        if ($addOn !== null && ($session['payment_status'] ?? '') === 'paid') {
            $payer?->recordAddOn($addOn, $quantity, (string) $session['id']);
        }

        return $this->successMethod();
    }

    /**
     * Money given back, from the app or from Stripe's dashboard. The charge does not name its invoice, so Stripe is asked.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleChargeRefunded(array $payload): Response
    {
        $charge = $payload['data']['object'];
        $payment = $charge['payment_intent'] ?? null;

        if (! is_string($payment)) {
            return $this->successMethod();
        }

        $paid = Cashier::stripe()->invoicePayments->all([
            'payment' => [
                'type'           => 'payment_intent',
                'payment_intent' => $payment,
            ],
        ]);

        BillingInvoice::query()
            ->where('provider_id', $paid->data[0]->invoice ?? '')
            ->first()
            ?->recordRefund((int) ($charge['amount_refunded'] ?? 0));

        return $this->successMethod();
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function keepRenewalInStep(array $payload): void
    {
        $data = $payload['data']['object'];
        $payer = User::query()->where('stripe_id', $data['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $data['customer'] ?? '')->first();
        // @end
        $subscription = $payer?->subscriptions()->where('stripe_id', $data['id'])->first();
        $end = $data['items']['data'][0]['current_period_end'] ?? $data['current_period_end'] ?? null;

        if ($subscription !== null && is_int($end)) {
            $subscription->forceFill(['renews_at' => Carbon::createFromTimestamp($end)])->save();
        }
        // @kit admin

        $payer?->recordPlanChange();
        // @end
    }
    // @kit admin

    /**
     * Why the card of an invoice was refused, for the admin: declined, expired, funds or confirm. Stripe keeps it on
     * the payment, which the invoice's event does not bring along. Null when Stripe can't say.
     */
    private static function failureOf(string $invoice): ?string
    {
        try {
            $tries = Cashier::stripe()->invoicePayments->all([
                'invoice' => $invoice,
                'expand'  => ['data.payment.payment_intent'],
            ]);
        } catch (ApiErrorException $exception) {
            report($exception);

            return null;
        }

        $payment = collect($tries->data)->last()->payment->payment_intent ?? null;

        if (! $payment instanceof PaymentIntent) {
            return null;
        }

        $error = $payment->last_payment_error;
        $code = $error->decline_code ?? $error->code ?? null;

        return match (true) {
            $payment->status === 'requires_action',
            $code === 'authentication_required' => 'confirm',
            $code === 'expired_card'            => 'expired',
            $code === 'insufficient_funds'      => 'funds',
            $code !== null                      => 'declined',
            default                             => null,
        };
    }
    // @end

    /**
     * The card a subscription was paid with on Stripe's page, taken over as the customer's card.
     *
     * @param  array<string, mixed>  $payload
     */
    private function keepCardInStep(array $payload): void
    {
        $data = $payload['data']['object'];
        $card = $data['default_payment_method'] ?? null;

        if (! is_string($card) || ! in_array($data['status'] ?? '', ['active', 'trialing', 'past_due'], true)) {
            return;
        }

        $payer = User::query()->where('stripe_id', $data['customer'] ?? '')->first();
        // @kit teams
        $payer = Team::query()->where('stripe_id', $data['customer'] ?? '')->first();
        // @end

        $payer?->useSubscriptionCard((string) $data['id'], $card);
    }

    /**
     * What the Invoices table shows for one of Stripe's invoices.
     *
     * @param  array<string, mixed>  $invoice
     * @return array<string, mixed>
     */
    private static function invoiceFields(array $invoice): array
    {
        $subscription = $invoice['parent']['subscription_details']['subscription'] ?? $invoice['subscription'] ?? null;
        $lines = $invoice['lines']['data'] ?? [];
        $last = is_array($lines) && $lines !== [] ? end($lines) : [];

        return [
            'provider_id' => $invoice['id'],
            'number'      => $invoice['number'] ?? $invoice['id'],
            'description' => $subscription !== null ?
                self::subscriptionLine($invoice, $last) :
                (string) ($last['description'] ?? 'Payment'),
            'currency'    => $invoice['currency'] ?? config('billing.currency'),
            'one_off'     => $subscription === null,
            'pdf_url'     => $invoice['invoice_pdf'] ?? null,
            'pay_url'     => $invoice['hosted_invoice_url'] ?? null,
        ];
    }

    /**
     * "Pro yearly, 8 seats", from the invoice's last line, which is the plan going forward.
     *
     * @param  array<string, mixed>  $invoice
     * @param  array<string, mixed>  $line
     */
    private static function subscriptionLine(array $invoice, array $line): string
    {
        $price = $line['pricing']['price_details']['price'] ?? $line['price']['id'] ?? null;
        $found = is_string($price) ? Plans::forPrice($price) : null;

        if ($found === null) {
            return (string) ($line['description'] ?? 'Subscription');
        }

        [$plan, $period] = $found;
        $seats = (int) ($line['quantity'] ?? 1);
        $text = $plan->perSeat() ? "{$plan->name()} {$period}, {$seats} ".Str::plural('seat', $seats) : "{$plan->name()} {$period}";
        $end = $line['period']['end'] ?? null;

        return ($invoice['billing_reason'] ?? '') === 'subscription_update' && is_int($end) ?
            $text.', until '.Carbon::createFromTimestamp($end)->format('M j') :
            $text;
    }
}
