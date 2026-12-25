<?php

namespace App\Http\Controllers\Billing;

use App\Models\Team;
use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use App\Billing\BillingInvoice;
use Laravel\Paddle\Subscription;
use App\Notifications\PaymentFailed;
use Laravel\Paddle\Http\Controllers\WebhookController;

/**
 * Paddle's webhook. Cashier keeps the customer, the subscription and its payments in step; this adds what the
 * kit shows: invoices, the renewal date, the card, add-ons, and a note to owners and admins when a payment fails.
 */
class PaddleWebhookController extends WebhookController
{
    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleSubscriptionCreated(array $payload): void
    {
        parent::handleSubscriptionCreated($payload);
        $this->keepRenewalInStep($payload['data']);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleSubscriptionUpdated(array $payload): void
    {
        parent::handleSubscriptionUpdated($payload);
        $this->keepRenewalInStep($payload['data']);
    }
    // @kit admin

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleSubscriptionCanceled(array $payload): void
    {
        parent::handleSubscriptionCanceled($payload);
        $this->recordPlanChange((string) ($payload['data']['id'] ?? ''));
    }

    /**
     * A refund, from the owner admin or from Paddle's own dashboard.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleAdjustmentCreated(array $payload): void
    {
        $invoice = BillingInvoice::query()->where('provider_id', $payload['data']['transaction_id'] ?? '')->first();

        if ($invoice === null || ($payload['data']['action'] ?? '') !== 'refund') {
            return;
        }

        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end
        $payer::keepRefundsInStep($invoice);
    }

    /**
     * Paddle sent a refund it had to look at first, or turned it down.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleAdjustmentUpdated(array $payload): void
    {
        $this->handleAdjustmentCreated($payload);
    }
    // @end

    /**
     * A payment Paddle took: for the plan, for an add-on, or one that had failed before.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleTransactionCompleted(array $payload): void
    {
        parent::handleTransactionCompleted($payload);

        $transaction = $payload['data'];
        $customer = (string) ($transaction['customer_id'] ?? '');
        // @kit !teams
        $payer = User::query()->whereRelation('customer', 'paddle_id', $customer)->first();
        // @else
        $payer = Team::query()->whereRelation('customer', 'paddle_id', $customer)->first();
        // @end

        if ($payer === null) {
            return;
        }

        $card = self::cardOf($transaction);

        if ($card !== null) {
            $payer->customer?->forceFill($card)->save();
        }

        // Changing the card makes a payment of nothing, which is no invoice.
        if (($transaction['origin'] ?? '') === 'subscription_payment_method_change') {
            return;
        }

        $payer->recordInvoice([
            ...self::invoiceFields($transaction),
            'status'          => 'paid',
            'next_attempt_at' => null,
            'paid_at'         => Carbon::parse($transaction['billed_at'] ?? 'now'),
        ]);

        foreach ($transaction['items'] ?? [] as $item) {
            $addOn = AddOn::forPrice((string) ($item['price']['id'] ?? ''));

            if ($addOn !== null) {
                $payer->recordAddOn($addOn, max(1, (int) ($item['quantity'] ?? 1)), (string) $transaction['id']);
            }
        }
    }

    /**
     * A renewal that did not go through. Paddle tries again on its own. Owners and admins hear of it once.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function handleTransactionPastDue(array $payload): void
    {
        $transaction = $payload['data'];
        $customer = (string) ($transaction['customer_id'] ?? '');
        // @kit !teams
        $payer = User::query()->whereRelation('customer', 'paddle_id', $customer)->first();
        // @else
        $payer = Team::query()->whereRelation('customer', 'paddle_id', $customer)->first();
        // @end

        if ($payer === null) {
            return;
        }

        $before = $payer->billingInvoices()->where('provider_id', $transaction['id'])->value('status');
        $attempts = collect(self::paymentsOf($transaction))->where('status', '!=', 'captured')->count();
        $record = $payer->recordInvoice([
            ...self::invoiceFields($transaction),
            'status'          => 'failed',
            'attempts'        => max(1, $attempts),
            'next_attempt_at' => null,
            // @kit admin
            'failure' => self::failureOf($transaction),
            // @end
        ]);

        if ($before === 'failed') {
            return;
        }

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

        foreach ($told as $person) {
            $person->notify(new PaymentFailed($payer->name, $payer->plan()->name(), $record, $url));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function keepRenewalInStep(array $data): void
    {
        $subscription = Subscription::query()->where('paddle_id', $data['id'] ?? '')->first();
        $renews = $data['next_billed_at'] ?? null;

        $subscription?->forceFill(['renews_at' => is_string($renews) ? Carbon::parse($renews) : null])->save();
        // @kit admin
        $this->recordPlanChange((string) ($data['id'] ?? ''));
        // @end
    }
    // @kit admin

    /**
     * Tells the owner admin's revenue about a plan that started, changed or ended.
     */
    private function recordPlanChange(string $subscription): void
    {
        $id = Subscription::query()->where('paddle_id', $subscription)->value('billable_id');
        $payers = User::query();
        // @kit teams
        $payers = Team::query();
        // @end

        $payers->whereKey($id)->first()?->recordPlanChange();
    }
    // @end

    /**
     * The card a payment was made with, as the customer's pm_ columns, or null for any other way to pay.
     *
     * @param  array<string, mixed>  $transaction
     * @return array{pm_type: string, pm_last_four: string, pm_expires: string|null}|null
     */
    private static function cardOf(array $transaction): ?array
    {
        $paid = collect(self::paymentsOf($transaction))->firstWhere('status', 'captured');
        $card = $paid['method_details']['card'] ?? null;

        if (! is_array($card)) {
            return null;
        }

        $month = $card['expiry_month'] ?? null;
        $year = $card['expiry_year'] ?? null;

        return [
            'pm_type'      => (string) ($card['type'] ?? 'card'),
            'pm_last_four' => (string) ($card['last4'] ?? ''),
            'pm_expires'   => $month !== null && $year !== null ? sprintf('%02d/%02d', $month, $year % 100) : null,
        ];
    }

    // @kit admin

    /**
     * Why the last try did not go through, as BillingInvoice::failureLabel() knows it, or null.
     *
     * @param  array<string, mixed>  $transaction
     */
    private static function failureOf(array $transaction): ?string
    {
        $code = collect(self::paymentsOf($transaction))->whereNotNull('error_code')->first()['error_code'] ?? null;

        return match ($code) {
            null                    => null,
            'authentication_failed' => 'confirm',
            'expired_card'          => 'expired',
            'not_enough_balance'    => 'funds',
            default                 => 'declined',
        };
    }
    // @end

    /**
     * Each try at taking the payment, newest first.
     *
     * @param  array<string, mixed>  $transaction
     * @return array<int, mixed>
     */
    private static function paymentsOf(array $transaction): array
    {
        $payments = $transaction['payments'] ?? [];

        return is_array($payments) ? array_values($payments) : [];
    }

    /**
     * What the Invoices table shows for one of Paddle's transactions.
     *
     * @param  array<string, mixed>  $transaction
     * @return array<string, mixed>
     */
    private static function invoiceFields(array $transaction): array
    {
        $item = $transaction['items'][0] ?? [];
        $price = (string) ($item['price']['id'] ?? '');
        $quantity = max(1, (int) ($item['quantity'] ?? 1));
        $addOn = AddOn::forPrice($price);
        $oneOff = ($transaction['subscription_id'] ?? null) === null || $addOn !== null;

        return [
            'provider_id' => $transaction['id'],
            'number'      => $transaction['invoice_number'] ?? $transaction['id'],
            'description' => $addOn?->describe($quantity) ?? self::subscriptionLine($transaction, $price, $quantity),
            'amount'      => (int) ($transaction['details']['totals']['grand_total'] ?? 0),
            'currency'    => strtolower((string) ($transaction['currency_code'] ?? config('billing.currency'))),
            'one_off'     => $oneOff,
        ];
    }

    /**
     * "Pro yearly, 8 seats", with "until Jan 15" when it pays for a change part way through the period.
     *
     * @param  array<string, mixed>  $transaction
     */
    private static function subscriptionLine(array $transaction, string $price, int $seats): string
    {
        $found = Plans::forPrice($price);

        if ($found === null) {
            return (string) ($transaction['items'][0]['price']['description'] ?? 'Subscription');
        }

        [$plan, $period] = $found;
        $text = $plan->perSeat() ? "{$plan->name()} {$period}, {$seats} ".Str::plural('seat', $seats) : "{$plan->name()} {$period}";
        $end = $transaction['billing_period']['ends_at'] ?? null;

        return ($transaction['origin'] ?? '') === 'subscription_update' && is_string($end) ?
            $text.', until '.Carbon::parse($end)->format('M j') :
            $text;
    }
}
