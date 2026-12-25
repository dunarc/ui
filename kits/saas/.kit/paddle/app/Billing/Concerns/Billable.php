<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use App\Billing\Money;
use App\Enums\HelpAction;
use App\Billing\PlanChange;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use Laravel\Paddle\Cashier;
use App\Billing\PaymentStep;
use Laravel\Paddle\Checkout;
use Laravel\Paddle\Customer;
use Illuminate\Support\Carbon;
use App\Billing\BillingDetails;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
use Laravel\Paddle\Subscription;
use Laravel\Paddle\Billable as PaddleBillable;
use Laravel\Paddle\Exceptions\PaddleException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Database\Eloquent\Relations\MorphOne;

/**
 * Pays through Paddle with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 *
 * Paddle takes payments in its overlay over the page, and its webhook keeps the subscription, the invoices and the
 * card in step. Before the Paddle keys are in .env, and on the demo's subscription, PaysLocally makes each change
 * here instead.
 */
trait Billable
{
    use HasPlan, KeepsBillingRecords, PaddleBillable, PaysLocally;

    // @kit admin
    use HelpedByAdmins;
    // @end

    /**
     * The provider's name, as the pages say it: "Payments run through Paddle".
     */
    public static function billingProvider(): string
    {
        return 'Paddle';
    }

    /**
     * Paddle's customer for whoever pays: Cashier's own relation, with its type spelled out.
     *
     * @return MorphOne<Customer, $this>
     */
    public function customer(): MorphOne
    {
        return $this->morphOne(Customer::class, 'billable');
    }

    public function paysLocally(): bool
    {
        return ! self::hasProviderKeys() || $this->onDemoSubscription();
    }

    /**
     * Paddle has two: the server's API key, and the client-side token its overlay opens with.
     */
    public static function hasProviderKeys(): bool
    {
        return filled(config('cashier.api_key')) && filled(config('cashier.client_side_token'));
    }

    public function subscribedPrice(): ?string
    {
        $subscription = $this->subscription();

        $price = $subscription?->valid() ? $subscription->items->first()?->getAttribute('price_id') : null;

        return is_string($price) ? $price : null;
    }

    public function subscribedSeats(): ?int
    {
        $subscription = $this->subscription();

        $quantity = $subscription?->valid() ? $subscription->items->first()?->getAttribute('quantity') : null;

        return is_numeric($quantity) ? (int) $quantity : null;
    }

    public function renewsAt(): ?CarbonInterface
    {
        $subscription = $this->subscription();
        $renews = $subscription?->valid() ? $subscription->getAttribute('renews_at') : null;

        return $renews !== null ? Carbon::parse($renews) : null;
    }

    /**
     * When a cancelled plan stops, or null while it keeps going.
     */
    public function endsAt(): ?CarbonInterface
    {
        $subscription = $this->subscription();

        return $subscription?->onGracePeriod() ? $subscription->ends_at : null;
    }

    /**
     * The card of the last payment, which the webhook keeps, such as ['brand' => 'visa', 'last4' => '4242', 'expires' => '08/28'].
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    public function card(): ?array
    {
        $customer = $this->customer;

        if ($customer === null || blank($customer->getAttribute('pm_last_four'))) {
            return $this->onDemoSubscription() ? self::demoCard() : null;
        }

        return [
            'brand'   => (string) $customer->getAttribute('pm_type'),
            'last4'   => (string) $customer->getAttribute('pm_last_four'),
            'expires' => $customer->getAttribute('pm_expires'),
        ];
    }

    /**
     * What Checkout's summary shows, from Paddle's price preview: the tax for the country, and the code.
     */
    public function previewCheckout(Plan $plan, string $period, int $seats, BillingDetails $details, ?string $code): Bill
    {
        if ($this->paysLocally()) {
            return $this->previewLocalCheckout($plan, $period, $seats, $code);
        }

        $discount = $code !== null ? $this->findDiscount($code) : null;
        $payload = [
            'items'         => self::paddleItems($plan, $period, $seats),
            'currency_code' => strtoupper(config()->string('billing.currency')),
        ];

        if (filled($details->country)) {
            $payload['address'] = ['country_code' => $details->country];
        }

        if ($this->customer !== null) {
            $payload['customer_id'] = $this->customer->paddle_id;
        }

        if ($discount !== null) {
            $payload['discount_id'] = $discount['id'];
        }

        $preview = $this->askPaddle(fn () => Cashier::api('POST', 'pricing-preview', $payload)['data']);
        $item = $preview['details']['line_items'][0] ?? [];
        $subtotal = (int) ($item['totals']['subtotal'] ?? 0);
        $off = (int) ($item['totals']['discount'] ?? 0);
        $tax = (int) ($item['totals']['tax'] ?? 0);
        $rate = (float) ($item['tax_rate'] ?? 0);
        $lines = [
            [
                'kind'   => 'item',
                'label'  => self::itemLine($plan, $period, $seats),
                'amount' => $subtotal,
            ],
        ];

        if ($discount !== null) {
            $lines[] = [
                'kind'   => 'discount',
                'label'  => (string) $code,
                'note'   => self::discountNote($discount, $period),
                'amount' => -$off,
            ];
        }

        if ($tax > 0) {
            $lines[] = [
                'kind'   => 'tax',
                'label'  => 'Tax, '.round($rate * 100, 2).'%',
                'amount' => $tax,
            ];
        }

        // The next payment loses a discount that was for the first one only.
        $forGood = ($discount['recur'] ?? false) && ($discount['maximum_recurring_intervals'] ?? null) === null;
        $kept = $forGood ? $off : 0;

        return new Bill(
            lines: $lines,
            due: (int) ($item['totals']['total'] ?? 0),
            currency: config()->string('billing.currency'),
            then: (int) round(($subtotal - $kept) * (1 + $rate)),
            from: self::periodFrom(now()->toImmutable(), $period),
            // Without a country, Paddle works the tax out in its overlay.
            taxLater: blank($details->country),
            code: $discount !== null ? $code : null,
            codeError: $code !== null && $discount === null ? 'This code does not work. Check it and try again.' : null,
        );
    }

    /**
     * Paddle's overlay, opened with the plan, the seats, the code and the billing details filled in.
     */
    public function startCheckout(Plan $plan, string $period, int $seats, ?string $code, string $doneUrl, string $backUrl): PaymentStep
    {
        if ($this->paysLocally()) {
            $this->checkoutLocally($plan, $period, $seats);

            return PaymentStep::page($doneUrl);
        }

        $price = (string) $plan->priceId($period);
        $quantity = $plan->perSeat() ? $seats : 1;
        $checkout = $this->askPaddle(fn () => $this->subscribe([$price => $quantity]));
        $this->syncBillingDetails();

        return $this->overlay('Waiting for Paddle to confirm the payment', $doneUrl, $checkout, array_filter([
            'discountCode' => $code,
        ]));
    }

    /**
     * What changing plan, period or seats costs today, as Paddle works it out: the new plan for the days left,
     * less what is unused of the current one.
     */
    public function previewChange(Plan $plan, string $period, int $seats): Bill
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return $this->previewLocalChange($plan, $period, $seats);
        }

        $current = $this->plan();
        $preview = $this->askPaddle(fn () => Cashier::api('PATCH', "subscriptions/{$subscription->paddle_id}/preview", [
            'items'                  => self::paddleItems($plan, $period, $seats),
            'proration_billing_mode' => 'prorated_immediately',
        ])['data']);
        $summary = $preview['update_summary'] ?? [];
        $renews = isset($preview['next_billed_at']) ? Carbon::parse($preview['next_billed_at']) : $this->renewsAt();
        $span = now()->format('M j').' to '.($renews?->format('M j') ?? '');
        $charge = (int) ($summary['charge']['amount'] ?? 0);
        $credit = (int) ($summary['credit']['amount'] ?? 0);
        $result = $summary['result'] ?? [];
        $lines = [];

        if ($charge > 0) {
            $lines[] = [
                'kind'   => 'item',
                'label'  => "{$plan->name()}, {$span}",
                'amount' => $charge,
            ];
        }

        if ($credit > 0) {
            $lines[] = [
                'kind'   => 'credit',
                'label'  => "Unused {$current->name()}, {$span}",
                'amount' => -$credit,
            ];
        }

        return new Bill(
            lines: $lines,
            due: ($result['action'] ?? '') === 'charge' ? (int) ($result['amount'] ?? 0) : 0,
            currency: config()->string('billing.currency'),
            then: $plan->total($period, $seats),
            from: $renews,
        );
    }

    /**
     * Moves to another plan, period or number of seats, and charges the difference to the day at once.
     */
    public function changePlan(Plan $plan, string $period, int $seats): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            $this->changePlanLocally($plan, $period, $seats);

            return;
        }

        $items = self::paddleItems($plan, $period, $seats);

        $this->askPaddle(fn () => $subscription->prorateImmediately()->swap($items));
        self::keepRenewalInStep($subscription, $this->askPaddle(fn () => $subscription->asPaddleSubscription()));
        // @kit admin
        $this->recordPlanChange();
        // @end
    }

    /**
     * Cancels at the end of the paid period. Nothing changes until then.
     */
    public function cancelPlan(?string $reason): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            $this->cancelLocally($reason);

            return;
        }

        $this->askPaddle(fn () => $subscription->cancel());
        $subscription->forceFill(['cancel_reason' => $reason])->save();
    }

    /**
     * Ends every plan at once, before whoever pays is deleted, so nothing is charged afterwards. Nothing is given
     * back. When Paddle can't confirm it, this throws, and the delete must stop.
     */
    public function endPlans(): void
    {
        foreach (Subscription::query()->whereMorphedTo('billable', $this)->get() as $subscription) {
            $over = $subscription->canceled() && ! $subscription->onGracePeriod();

            if ($over || str_starts_with($subscription->paddle_id, 'sub_demo_')) {
                continue;
            }

            $this->askPaddle(function () use ($subscription): void {
                try {
                    $subscription->cancelNow();
                } catch (PaddleException $exception) {
                    // Already cancelled in Paddle, which is what we want.
                    if (($subscription->asPaddleSubscription()['status'] ?? '') !== Subscription::STATUS_CANCELED) {
                        throw $exception;
                    }

                    $subscription->forceFill([
                        'status'  => Subscription::STATUS_CANCELED,
                        'ends_at' => now(),
                    ])->save();
                }
            });
        }

        $this->unsetRelation('subscriptions');
    }

    public function resumePlan(): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            $this->resumeLocally();

            return;
        }

        $this->askPaddle(fn () => $subscription->stopCancelation());
        $subscription->forceFill(['cancel_reason' => null])->save();
    }

    /**
     * Charges the card on file for an add-on at once. Paddle takes the payment a moment later, and its webhook
     * keeps the add-on then, so this is false: the add-on is not kept yet.
     */
    public function buyAddOn(AddOn $addOn, int $quantity): bool
    {
        if ($this->paysLocally()) {
            $this->buyAddOnLocally($addOn, $quantity);

            return true;
        }

        $subscription = $this->subscription();

        if ($subscription === null) {
            throw new PaymentProblem('There is no card on file yet. Pay with another card.');
        }

        $this->askPaddle(fn () => $subscription->chargeAndInvoice([(string) $addOn->priceId() => $quantity]));

        return false;
    }

    /**
     * Paddle's overlay for an add-on paid with another card. The webhook keeps the add-on once it is paid.
     */
    public function addOnCheckout(AddOn $addOn, int $quantity, string $doneUrl, string $backUrl): PaymentStep
    {
        $checkout = $this->askPaddle(fn () => $this->checkout([(string) $addOn->priceId() => $quantity]));

        return $this->overlay('Waiting for Paddle to confirm the payment', $doneUrl, $checkout);
    }

    /**
     * Paddle's overlay for changing the card of the plan, or null when there is no plan to change it on.
     */
    public function cardPage(string $backUrl): ?PaymentStep
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return null;
        }

        $transaction = $this->askPaddle(fn () => $subscription->paymentMethodUpdateTransaction());

        return PaymentStep::overlay('paddle', 'Waiting for Paddle to save the card', $backUrl, $this->paddleSettings([
            'transactionId' => $transaction['id'],
        ]));
    }

    /**
     * Paddle can't be asked to try a failed payment again at once. Its overlay asks for the card instead, and then
     * takes the payment that is due.
     */
    public function retryPayment(): ?PaymentStep
    {
        if ($this->paysLocally()) {
            $this->retryLocally();

            return null;
        }

        return $this->cardPage(route('settings.show', ['section' => 'billing']));
    }

    /**
     * Paddle's own invoice, made for each payment it takes. Paddle's link works for a short while only, so it is
     * asked for each time.
     */
    public function invoicePdf(BillingInvoice $invoice): ?string
    {
        $id = (string) $invoice->provider_id;

        if (! str_starts_with($id, 'txn_') || $this->paysLocally()) {
            return $invoice->pdf_url;
        }

        $url = $this->askPaddle(fn () => Cashier::api('GET', "transactions/{$id}/invoice")['data']['url'] ?? null);

        return is_string($url) ? $url : null;
    }

    /**
     * Gives Paddle's customer the billing name and email, which its receipts and invoices use.
     */
    public function syncBillingDetails(): void
    {
        $customer = $this->customer;

        if ($customer === null || $this->paysLocally()) {
            return;
        }

        $details = [
            'name'  => (string) $this->paddleName(),
            'email' => (string) $this->paddleEmail(),
        ];

        $this->askPaddle(fn () => Cashier::api('PATCH', "customers/{$customer->paddle_id}", $details));
        $customer->forceFill($details)->save();
    }

    /**
     * The name on Paddle's invoices: the billing name, or the payer's own.
     */
    public function paddleName(): ?string
    {
        return $this->getAttribute('billing_name') ?: $this->getAttribute('name');
    }

    public function paddleEmail(): ?string
    {
        return $this->getAttribute('billing_email') ?: $this->getAttribute('email');
    }

    /**
     * A subscription for the demo data, and for paying locally. Paddle never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats, ?CarbonInterface $renewsAt = null): void
    {
        $subscription = new Subscription([
            'type'      => 'default',
            'paddle_id' => 'sub_demo_'.Str::lower(Str::random(14)),
            'status'    => Subscription::STATUS_ACTIVE,
        ]);
        $subscription->forceFill(['renews_at' => $renewsAt ?? self::periodFrom(now()->toImmutable(), $period)]);
        $this->subscriptions()->save($subscription);

        $subscription->items()->create([
            'product_id' => 'pro_demo_'.$plan->key,
            'price_id'   => (string) $plan->priceId($period),
            'status'     => 'active',
            'quantity'   => $seats,
        ]);

        // Anything that read the subscriptions before sees the new one.
        $this->unsetRelation('subscriptions');
        // @kit admin
        $this->recordPlanChange();
        // @end
    }
    // @kit admin

    /**
     * What an admin can do through Paddle, besides cancelling a plan. Paddle has no way to try a failed payment
     * again at once: it does that by itself, for some weeks.
     *
     * @return list<HelpAction>
     */
    public static function providerHelp(): array
    {
        return [HelpAction::Discount];
    }

    public static function canRefund(): bool
    {
        return true;
    }

    /**
     * Asks Paddle to give money back. Paddle sends most small refunds at once and looks at the others first, so the
     * webhook puts the invoice right when Paddle turns one down.
     */
    public function refund(BillingInvoice $invoice, int $amount): ?string
    {
        if ($this->paysLocally()) {
            $invoice->recordRefund($invoice->refunded + $amount);

            return null;
        }

        $id = (string) $invoice->provider_id;

        // Without this, a payment Paddle never took would read as refunded with no money sent.
        if (! str_starts_with($id, 'txn_')) {
            throw new PaymentProblem('Paddle does not know this payment, so there is nothing to give back.');
        }

        $this->askPaddle(function () use ($id, $amount): void {
            $transaction = Cashier::api('GET', "transactions/{$id}", ['include' => 'adjustments'])['data'];

            Cashier::api('POST', 'adjustments', [
                'action'         => 'refund',
                'type'           => 'partial',
                'transaction_id' => $id,
                'reason'         => 'Refunded by an admin',
                'items'          => self::refundItems($transaction, $amount),
            ]);
        });
        self::keepRefundsInStep($invoice);

        return null;
    }

    /**
     * Copies how much of a payment was given back from Paddle's refunds of it: those sent, and those Paddle still
     * looks at. One that Paddle turned down no longer counts.
     */
    public static function keepRefundsInStep(BillingInvoice $invoice): void
    {
        $refunds = collect((array) Cashier::api('GET', 'adjustments', [
            'transaction_id' => $invoice->provider_id,
            'action'         => 'refund',
        ])['data'])->whereIn('status', ['approved', 'pending_approval']);
        $refunded = min($invoice->amount, (int) $refunds->sum(fn (array $refund): int => (int) $refund['totals']['total']));

        $invoice->forceFill([
            'refunded'    => $refunded,
            'refunded_at' => $refunded > 0 ? Carbon::parse($refunds->max('created_at')) : null,
        ])->save();
    }

    /**
     * Paddle keeps the discount on the subscription until the next renewal has used it.
     */
    public function discountNextPayment(int $percent): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return;
        }

        if ($subscription->pastDue()) {
            throw new PaymentProblem('Paddle takes no discount while a payment is overdue. Give it once that is paid.');
        }

        if ($this->askPaddle(fn () => $subscription->asPaddleSubscription())['discount'] ?? null) {
            throw new PaymentProblem('They already have a discount, and Paddle keeps one at a time.');
        }

        $this->askPaddle(function () use ($subscription, $percent): void {
            $discount = Cashier::api('POST', 'discounts', [
                'description'          => "{$percent}% off the next payment",
                'type'                 => 'percentage',
                'amount'               => (string) $percent,
                'enabled_for_checkout' => false,
                'mode'                 => 'custom',
                // Paddle takes no one-off discount on a running plan, so this one lasts for one renewal.
                'recur'                       => true,
                'maximum_recurring_intervals' => 1,
            ])['data'];

            $subscription->updatePaddleSubscription([
                'discount' => [
                    'id'             => $discount['id'],
                    'effective_from' => 'next_billing_period',
                ],
            ]);
        });
    }

    public function providerUrl(): ?string
    {
        $subscription = $this->subscription();

        return $subscription !== null ? self::paddleDashboard("subscriptions-v2/{$subscription->paddle_id}") : null;
    }

    public static function paymentUrl(BillingInvoice $invoice): ?string
    {
        return str_starts_with((string) $invoice->provider_id, 'txn_') ? self::paddleDashboard("transactions-v2/{$invoice->provider_id}") : null;
    }
    // @end

    public function onDemoSubscription(): bool
    {
        return str_starts_with((string) $this->subscription()?->paddle_id, 'sub_demo_');
    }

    /**
     * Ends the demo's subscriptions: this payer's, or everyone's.
     */
    public static function endDemoSubscriptions(?self $payer = null): void
    {
        Subscription::query()
            ->where('paddle_id', 'like', 'sub_demo_%')
            ->when($payer, fn ($query, self $payer) => $query->whereMorphedTo('billable', $payer))
            ->get()
            ->each(function (Subscription $subscription): void {
                // @kit admin
                // Their plan changes go too, so the admin's revenue never counts the demo.
                PlanChange::query()
                    ->where(static::query()->getModel()->getForeignKey(), $subscription->getAttribute('billable_id'))
                    ->delete();
                // @end
                $subscription->items()->delete();
                $subscription->delete();
            });
    }

    /**
     * Copies when the paid period ends from Paddle's subscription, for Settings › Billing.
     *
     * @param  array<string, mixed>  $paddle
     */
    public static function keepRenewalInStep(Subscription $subscription, array $paddle): void
    {
        $renews = $paddle['next_billed_at'] ?? null;

        $subscription->forceFill(['renews_at' => is_string($renews) ? Carbon::parse($renews) : null])->save();
    }

    protected function updateLocalSubscription(Plan $plan, string $period, int $seats, CarbonInterface $renewsAt): void
    {
        $subscription = $this->subscription();

        if ($subscription === null) {
            return;
        }

        $subscription->forceFill([
            'renews_at'     => $renewsAt,
            'ends_at'       => null,
            'cancel_reason' => null,
        ])->save();
        $subscription->items()->update([
            'product_id' => 'pro_demo_'.$plan->key,
            'price_id'   => (string) $plan->priceId($period),
            'quantity'   => $plan->perSeat() ? $seats : 1,
        ]);

        $this->unsetRelation('subscriptions');
        // @kit admin
        $this->recordPlanChange();
        // @end
    }

    protected function endLocalSubscriptionAt(?CarbonInterface $endsAt, ?string $reason): void
    {
        $this->subscription()?->forceFill([
            'ends_at'       => $endsAt,
            'cancel_reason' => $reason,
        ])->save();

        $this->unsetRelation('subscriptions');
    }

    /**
     * The overlay for a checkout Cashier made, with the billing address filled in.
     *
     * @param  array<string, mixed>  $extra
     */
    private function overlay(string $waiting, string $done, Checkout $checkout, array $extra = []): PaymentStep
    {
        $options = $checkout->options();
        $address = array_filter([
            'countryCode' => $this->getAttribute('billing_country'),
            'city'        => $this->getAttribute('billing_city'),
            'firstLine'   => $this->getAttribute('billing_address'),
        ]);

        // Cashier's settings are for a checkout drawn inside the page. paddleSettings() puts the overlay's in.
        unset($options['settings']);

        if ($address !== [] && isset($options['customer'])) {
            $options['customer']['address'] = $address;
        }

        return PaymentStep::overlay('paddle', $waiting, $done, $this->paddleSettings([...$options, ...$extra]));
    }

    /**
     * What Paddle.js needs to open its overlay: the client-side token, sandbox or live, and the checkout itself.
     *
     * @param  array<string, mixed>  $checkout
     * @return array<string, mixed>
     */
    private function paddleSettings(array $checkout): array
    {
        return [
            'token'    => config('cashier.client_side_token'),
            'sandbox'  => config()->boolean('cashier.sandbox'),
            'checkout' => [
                ...$checkout,
                'settings' => [
                    'displayMode' => 'overlay',
                    'allowLogout' => false,
                ],
            ],
        ];
    }

    /**
     * An active discount with this code, as Paddle has it, or null when there is none.
     *
     * @return array<string, mixed>|null
     */
    private function findDiscount(string $code): ?array
    {
        $query = [
            'code'   => $code,
            'status' => 'active',
        ];
        $found = $this->askPaddle(fn () => Cashier::api('GET', 'discounts', $query)['data'][0] ?? null);

        return is_array($found) && ($found['enabled_for_checkout'] ?? true) ? $found : null;
    }

    // @kit admin

    /**
     * An amount to give back, spread over the lines of a payment, as Paddle refunds each line by itself. A change
     * of plan part way through a period has more than one.
     *
     * @param  array<string, mixed>  $transaction
     * @return list<array{item_id: string, type: string, amount: string}>
     */
    private static function refundItems(array $transaction, int $amount): array
    {
        $returned = collect((array) ($transaction['adjustments'] ?? []))
            ->whereIn('status', ['approved', 'pending_approval'])
            ->flatMap(fn (array $adjustment): array => $adjustment['items'] ?? []);
        $items = [];

        foreach ($transaction['details']['line_items'] ?? [] as $line) {
            $before = $returned->where('item_id', $line['id'])->sum(fn (array $item): int => (int) ($item['totals']['total'] ?? 0));
            $part = min($amount, (int) $line['totals']['total'] - $before);

            if ($part > 0) {
                $items[] = [
                    'item_id' => (string) $line['id'],
                    'type'    => 'partial',
                    'amount'  => (string) $part,
                ];
                $amount -= $part;
            }
        }

        return $items;
    }

    /**
     * A page in Paddle's dashboard, of the sandbox or the live account.
     */
    private static function paddleDashboard(string $path): string
    {
        $host = config()->boolean('cashier.sandbox') ? 'sandbox-vendors' : 'vendors';

        return "https://{$host}.paddle.com/{$path}";
    }
    // @end

    /**
     * @return list<array{price_id: string, quantity: int}>
     */
    private static function paddleItems(Plan $plan, string $period, int $seats): array
    {
        return [
            [
                'price_id' => (string) $plan->priceId($period),
                'quantity' => $plan->perSeat() ? $seats : 1,
            ],
        ];
    }

    /**
     * "20% off the first year", under the code in the summary.
     *
     * @param  array<string, mixed>  $discount
     */
    private static function discountNote(array $discount, string $period): string
    {
        $amount = (string) ($discount['amount'] ?? '0');
        $off = ($discount['type'] ?? '') === 'percentage' ?
            "{$amount}% off" :
            Money::format((int) $amount, $discount['currency_code'] ?? null).' off';
        $times = $discount['maximum_recurring_intervals'] ?? null;
        $unit = $period === 'yearly' ? 'year' : 'month';

        return match (true) {
            ! ($discount['recur'] ?? false) => "{$off} the first {$unit}",
            $times === null                 => "{$off}, for good",
            default                         => "{$off} for {$times} ".Str::plural($unit, (int) $times),
        };
    }

    /**
     * Runs a call to Paddle, and turns what can go wrong into a PaymentProblem the page shows.
     *
     * @template TResult
     *
     * @param  callable(): TResult  $call
     * @return TResult
     */
    private function askPaddle(callable $call): mixed
    {
        try {
            return $call();
        } catch (PaddleException $exception) {
            $code = (string) ($exception->getError()['code'] ?? '');

            if (str_contains($code, 'declined') || str_contains($code, 'payment_failed')) {
                throw new PaymentProblem('The card was declined. Update the card, then try again.');
            }

            if ($code === 'adjustment_pending_refund_request') {
                throw new PaymentProblem('Paddle is still looking at the last refund of this payment. Try again once that is done.');
            }

            // Paddle holds a subscription still for the half hour before it renews.
            if ($code === 'subscription_locked_renewal') {
                throw new PaymentProblem('This plan is about to renew, and Paddle changes nothing until it has. Try again in half an hour.');
            }

            report($exception);

            throw PaymentProblem::because('Paddle could not make this change. Try again in a moment.', 'Paddle', $exception);
        } catch (ConnectionException $exception) {
            report($exception);

            throw PaymentProblem::because('Paddle could not be reached. Try again in a moment.', 'Paddle', $exception);
        }
    }
}
