<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use App\Enums\HelpAction;
use Stripe\PaymentMethod;
use App\Billing\PlanChange;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use Laravel\Cashier\Coupon;
use App\Billing\PaymentStep;
use Laravel\Cashier\Cashier;
use Illuminate\Support\Carbon;
use App\Billing\BillingDetails;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
use Laravel\Cashier\Subscription;
use Stripe\Exception\CardException;
use Stripe\Exception\ApiErrorException;
use Stripe\Exception\ApiConnectionException;
use Stripe\Exception\InvalidRequestException;
use Stripe\Subscription as StripeSubscription;
use Laravel\Cashier\Billable as CashierBillable;
use Laravel\Cashier\Exceptions\IncompletePayment;
use Laravel\Cashier\PaymentMethod as CashierPaymentMethod;

/**
 * Pays through Stripe with Laravel Cashier. The kit's other payment providers bring their own version of this file.
 *
 * Before the Stripe keys are in .env, and on the demo's subscription, PaysLocally makes each change here instead.
 */
trait Billable
{
    use CashierBillable, HasPlan, KeepsBillingRecords, PaysLocally;

    // @kit admin
    use HelpedByAdmins;
    // @end

    /**
     * The provider's name, as the pages say it: "Payments run through Stripe".
     */
    public static function billingProvider(): string
    {
        return 'Stripe';
    }

    public function paysLocally(): bool
    {
        return ! self::hasProviderKeys() || $this->onDemoSubscription();
    }

    public static function hasProviderKeys(): bool
    {
        return filled(config('cashier.secret'));
    }

    public function subscribedPrice(): ?string
    {
        $subscription = $this->subscription();

        return $subscription?->valid() ? $subscription->stripe_price : null;
    }

    public function subscribedSeats(): ?int
    {
        $subscription = $this->subscription();

        return $subscription?->valid() ? $subscription->quantity : null;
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
     * The card on file, such as ['brand' => 'visa', 'last4' => '4242', 'expires' => '08/28'].
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    public function card(): ?array
    {
        if (blank($this->getAttribute('pm_last_four'))) {
            return $this->onDemoSubscription() ? self::demoCard() : null;
        }

        return [
            'brand'   => (string) $this->getAttribute('pm_type'),
            'last4'   => (string) $this->getAttribute('pm_last_four'),
            'expires' => $this->getAttribute('pm_expires'),
        ];
    }

    public function previewCheckout(Plan $plan, string $period, int $seats, BillingDetails $details, ?string $code): Bill
    {
        if ($this->paysLocally()) {
            return $this->previewLocalCheckout($plan, $period, $seats, $code);
        }

        $promotion = $code !== null ? $this->askStripe(fn () => $this->findActivePromotionCode($code)) : null;
        $params = [
            'currency'             => config()->string('billing.currency'),
            'automatic_tax'        => ['enabled' => config()->boolean('billing.tax')],
            'customer_details'     => ['address' => self::stripeAddressOf($details)],
            'subscription_details' => [
                'items' => [
                    [
                        'price'    => (string) $plan->priceId($period),
                        'quantity' => $plan->perSeat() ? $seats : 1,
                    ],
                ],
            ],
        ];

        if ($this->hasStripeId()) {
            $params['customer'] = $this->stripeId();
        }

        if ($promotion !== null) {
            $params['discounts'] = [['promotion_code' => $promotion->asStripePromotionCode()->id]];
        }

        $invoice = $this->askStripe(fn () => Cashier::stripe()->invoices->createPreview($params));
        $subtotal = $invoice->subtotal;
        $discount = (int) collect($invoice->total_discount_amounts ?? [])->sum('amount');
        $tax = max(0, $invoice->total - $subtotal + $discount);
        $rate = $subtotal - $discount > 0 ? $tax / ($subtotal - $discount) : 0;
        $lines = [
            [
                'kind'   => 'item',
                'label'  => self::itemLine($plan, $period, $seats),
                'amount' => $subtotal,
            ],
        ];

        if ($promotion !== null) {
            $lines[] = [
                'kind'   => 'discount',
                'label'  => $code,
                'note'   => self::couponNote($promotion->coupon(), $period),
                'amount' => -$discount,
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
        $kept = $promotion?->coupon()->duration() === 'forever' ? $discount : 0;

        return new Bill(
            lines: $lines,
            due: $invoice->total,
            currency: config()->string('billing.currency'),
            then: (int) round(($subtotal - $kept) * (1 + $rate)),
            from: self::periodFrom(now()->toImmutable(), $period),
            taxLater: ! config()->boolean('billing.tax'),
            code: $promotion !== null ? $code : null,
            codeError: $code !== null && $promotion === null ? 'This code does not work. Check it and try again.' : null,
        );
    }

    /**
     * Where to go to pay: Stripe Checkout, or the done page straight away when paying locally.
     */
    public function startCheckout(Plan $plan, string $period, int $seats, ?string $code, string $doneUrl, string $backUrl): PaymentStep
    {
        if ($this->paysLocally()) {
            $this->checkoutLocally($plan, $period, $seats);

            return PaymentStep::page($doneUrl);
        }

        $this->askStripe(fn () => $this->createOrGetStripeCustomer());
        $this->syncBillingDetails();

        $subscription = $this->newSubscription('default', (string) $plan->priceId($period))
            ->quantity($plan->perSeat() ? $seats : 1);
        $promotion = $code !== null ? $this->askStripe(fn () => $this->findActivePromotionCode($code)) : null;

        if ($promotion !== null) {
            $subscription->withPromotionCode($promotion->asStripePromotionCode()->id);
        }

        $checkout = $this->askStripe(fn () => $subscription->checkout([
            'success_url' => $doneUrl.(str_contains($doneUrl, '?') ? '&' : '?').'checkout={CHECKOUT_SESSION_ID}',
            'cancel_url'  => $backUrl,
        ]));

        return PaymentStep::page((string) $checkout->asStripeCheckoutSession()->url);
    }

    /**
     * What changing plan, period or seats costs today, as Stripe works it out to the second.
     */
    public function previewChange(Plan $plan, string $period, int $seats): Bill
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return $this->previewLocalChange($plan, $period, $seats);
        }

        $current = $this->plan();
        $invoice = $this->askStripe(fn () => $subscription->alwaysInvoice()->previewInvoice([
            (string) $plan->priceId($period) => ['quantity' => $plan->perSeat() ? $seats : 1],
        ]));
        $lines = [];

        foreach ($invoice?->invoiceLineItems() ?? [] as $line) {
            $span = ($line->startDateAsCarbon()?->format('M j') ?? '').' to '.($line->endDateAsCarbon()?->format('M j') ?? '');
            $amount = (int) $line->asStripeInvoiceLineItem()->amount;
            $lines[] = [
                'kind'   => $amount < 0 ? 'credit' : 'item',
                'label'  => $amount < 0 ? "Unused {$current->name()}, {$span}" : "{$plan->name()}, {$span}",
                'amount' => $amount,
            ];
        }

        $renews = $period === $this->billingPeriod() ?
            $this->renewsAt() :
            self::periodFrom(now()->toImmutable(), $period);

        return new Bill(
            lines: $lines,
            due: max(0, $invoice?->rawTotal() ?? 0),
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

        $this->askStripe(fn () => $subscription->alwaysInvoice()->swap([
            (string) $plan->priceId($period) => ['quantity' => $plan->perSeat() ? $seats : 1],
        ]));
        self::keepRenewalInStep($subscription, $subscription->asStripeSubscription());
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

        $this->askStripe(fn () => $subscription->cancel());
        $subscription->forceFill(['cancel_reason' => $reason])->save();
    }

    /**
     * Ends every plan at once, before whoever pays is deleted, so nothing is charged afterwards. Nothing is given
     * back. When Stripe can't confirm it, this throws, and the delete must stop.
     */
    public function endPlans(): void
    {
        foreach (Subscription::query()->where($this->getForeignKey(), $this->getKey())->get() as $subscription) {
            $over = $subscription->ended() || $subscription->stripe_status === StripeSubscription::STATUS_INCOMPLETE_EXPIRED;

            if ($over || str_starts_with($subscription->stripe_id, 'sub_demo_')) {
                continue;
            }

            $this->askStripe(function () use ($subscription): void {
                try {
                    $subscription->noProrate()->cancelNow();
                } catch (InvalidRequestException $exception) {
                    // Already gone in Stripe, which is what we want.
                    if ($exception->getStripeCode() !== 'resource_missing') {
                        throw $exception;
                    }

                    $subscription->markAsCanceled();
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

        $this->askStripe(fn () => $subscription->resume());
        $subscription->forceFill(['cancel_reason' => null])->save();
    }

    /**
     * Charges the card on file for an add-on at once, and keeps it. True once it is kept.
     */
    public function buyAddOn(AddOn $addOn, int $quantity): bool
    {
        if ($this->paysLocally()) {
            $this->buyAddOnLocally($addOn, $quantity);

            return true;
        }

        $invoice = $this->askStripe(fn () => $this->invoicePrice((string) $addOn->priceId(), $quantity))->asStripeInvoice();

        $this->recordAddOn($addOn, $quantity, $invoice->id);
        $this->recordInvoice([
            'provider_id' => $invoice->id,
            'number'      => $invoice->number,
            'description' => $addOn->describe($quantity),
            'amount'      => $invoice->total,
            'one_off'     => true,
            'status'      => 'paid',
            'pdf_url'     => $invoice->invoice_pdf,
            'paid_at'     => now(),
        ]);

        return true;
    }

    /**
     * Stripe Checkout for an add-on paid with another card. The webhook keeps the add-on once it is paid.
     */
    public function addOnCheckout(AddOn $addOn, int $quantity, string $doneUrl, string $backUrl): PaymentStep
    {
        $checkout = $this->askStripe(fn () => $this->checkout([(string) $addOn->priceId() => $quantity], [
            'success_url'      => $doneUrl,
            'cancel_url'       => $backUrl,
            'invoice_creation' => ['enabled' => true],
            'metadata'         => [
                'add_on'   => $addOn->key,
                'quantity' => $quantity,
            ],
        ]));

        return PaymentStep::page((string) $checkout->asStripeCheckoutSession()->url);
    }

    /**
     * Stripe's own page for changing the card, or null when paying locally, where there is no card.
     */
    public function cardPage(string $backUrl): ?PaymentStep
    {
        return $this->paysLocally() ? null : PaymentStep::page($this->askStripe(fn () => $this->billingPortalUrl($backUrl)));
    }

    /**
     * Tries the failed payment again with the card on file. Throws when the bank says no again. Stripe pays it
     * here, so there is no next step.
     */
    public function retryPayment(): ?PaymentStep
    {
        if ($this->paysLocally()) {
            $this->retryLocally();

            return null;
        }

        $failed = $this->failedInvoice();

        if ($failed === null || $failed->provider_id === null) {
            return null;
        }

        $this->askStripe(fn () => $this->findInvoice((string) $failed->provider_id)?->pay());
        $failed->forceFill([
            'status'          => 'paid',
            'next_attempt_at' => null,
            'paid_at'         => now(),
        ])->save();

        return null;
    }

    /**
     * Stripe's PDF, which the webhook keeps with the invoice.
     */
    public function invoicePdf(BillingInvoice $invoice): ?string
    {
        return $invoice->pdf_url;
    }

    public function syncBillingDetails(): void
    {
        if ($this->hasStripeId() && ! $this->paysLocally()) {
            $this->askStripe(fn () => $this->syncStripeCustomerDetails());
        }
    }

    /**
     * The name on Stripe's invoices: the billing name, or the payer's own.
     */
    public function stripeName(): ?string
    {
        return $this->getAttribute('billing_name') ?: $this->getAttribute('name');
    }

    public function stripeEmail(): ?string
    {
        return $this->getAttribute('billing_email') ?: $this->getAttribute('email');
    }

    /**
     * @return array<string, string|null>
     */
    public function stripeAddress(): array
    {
        return self::stripeAddressOf(BillingDetails::of($this, '', ''));
    }

    /**
     * A subscription for the demo data, and for paying locally. Stripe never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats, ?CarbonInterface $renewsAt = null): void
    {
        $price = (string) $plan->priceId($period);

        $subscription = new Subscription([
            'type'          => 'default',
            'stripe_id'     => 'sub_demo_'.Str::lower(Str::random(14)),
            'stripe_status' => 'active',
            'stripe_price'  => $price,
            'quantity'      => $seats,
            'renews_at'     => $renewsAt ?? self::periodFrom(now()->toImmutable(), $period),
        ]);
        $this->subscriptions()->save($subscription);

        $subscription->items()->create([
            'stripe_id'      => 'si_demo_'.Str::lower(Str::random(14)),
            'stripe_product' => 'prod_demo_'.$plan->key,
            'stripe_price'   => $price,
            'quantity'       => $seats,
        ]);

        // Anything that read the subscriptions before sees the new one.
        $this->unsetRelation('subscriptions');
        // @kit admin
        $this->recordPlanChange();
        // @end
    }

    public function onDemoSubscription(): bool
    {
        return str_starts_with((string) $this->subscription()?->stripe_id, 'sub_demo_');
    }

    /**
     * Ends the demo's subscriptions: this payer's, or everyone's.
     */
    public static function endDemoSubscriptions(?self $payer = null): void
    {
        $subscriptions = Subscription::query()
            ->where('stripe_id', 'like', 'sub_demo_%')
            ->when($payer, fn ($query, self $payer) => $query->where($payer->getForeignKey(), $payer->getKey()));
        // @kit admin
        // Their plan changes go with them, so the admin's revenue never counts the demo.
        $column = static::query()->getModel()->getForeignKey();
        PlanChange::query()->whereIn($column, $subscriptions->clone()->select($column))->delete();
        // @end
        $subscriptions->delete();
    }

    /**
     * Copies when the paid period ends from Stripe's subscription, for Settings › Billing.
     */
    public static function keepRenewalInStep(Subscription $subscription, StripeSubscription $stripe): void
    {
        // Newer Stripe API versions keep the period on each item rather than on the subscription.
        $end = $stripe->items->data[0]->current_period_end ?? $stripe->current_period_end ?? null;

        if (is_int($end)) {
            $subscription->forceFill(['renews_at' => Carbon::createFromTimestamp($end)])->save();
        }
    }

    // @kit admin
    /**
     * @return list<HelpAction>
     */
    public static function providerHelp(): array
    {
        return [HelpAction::Retry, HelpAction::Discount];
    }

    public static function canRefund(): bool
    {
        return true;
    }

    /**
     * Stripe makes a credit note for the amount, and sends the money back to the card.
     */
    public function refund(BillingInvoice $invoice, int $amount): ?string
    {
        $total = $invoice->refunded + $amount;
        $note = null;

        if (! $this->paysLocally()) {
            // Without this, a payment Stripe never took would read as refunded with no money sent.
            if (! str_starts_with((string) $invoice->provider_id, 'in_')) {
                throw new PaymentProblem('Stripe does not know this payment, so there is nothing to give back.');
            }

            $note = $this->askStripe(fn () => Cashier::stripe()->creditNotes->create([
                'invoice'       => (string) $invoice->provider_id,
                'amount'        => $amount,
                'refund_amount' => $amount,
            ], ['idempotency_key' => "refund-{$invoice->provider_id}-{$total}"]));
        }

        $invoice->recordRefund($total);

        return $note?->pdf;
    }

    /**
     * A coupon made for this one payment. Discounts that are already on the subscription stay.
     */
    public function discountNextPayment(int $percent): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return;
        }

        $this->askStripe(function () use ($subscription, $percent): void {
            $coupon = Cashier::stripe()->coupons->create([
                'name'            => "{$percent}% off the next payment",
                'percent_off'     => $percent,
                'duration'        => 'once',
                'max_redemptions' => 1,
            ]);
            $running = collect($subscription->asStripeSubscription()->discounts)
                ->map(fn (mixed $discount): array => ['discount' => is_string($discount) ? $discount : $discount->id]);

            $subscription->updateStripeSubscription([
                'discounts' => [...$running->values()->all(), ['coupon' => $coupon->id]],
            ]);
        });
    }

    public function providerUrl(): ?string
    {
        return $this->hasStripeId() ? self::stripeDashboard("customers/{$this->stripeId()}") : null;
    }

    /**
     * A payment's page in Stripe, or null for one Stripe does not know.
     */
    public static function paymentUrl(BillingInvoice $invoice): ?string
    {
        return str_starts_with((string) $invoice->provider_id, 'in_') ? self::stripeDashboard("invoices/{$invoice->provider_id}") : null;
    }

    // @end
    /**
     * Stripe's checkout page keeps the card on the subscription. It becomes the customer's card, the one the app
     * shows, add-ons are charged to and Update card changes, and it comes off the subscription, so a card changed
     * later is also the one that renews it.
     */
    public function useSubscriptionCard(string $subscription, string $paymentMethod): void
    {
        $this->updateDefaultPaymentMethod($paymentMethod);
        Cashier::stripe()->subscriptions->update($subscription, ['default_payment_method' => '']);
    }

    protected function updateLocalSubscription(Plan $plan, string $period, int $seats, CarbonInterface $renewsAt): void
    {
        $subscription = $this->subscription();

        if ($subscription === null) {
            return;
        }

        $price = (string) $plan->priceId($period);
        $quantity = $plan->perSeat() ? $seats : 1;

        $subscription->forceFill([
            'stripe_price'  => $price,
            'quantity'      => $quantity,
            'renews_at'     => $renewsAt,
            'ends_at'       => null,
            'cancel_reason' => null,
        ])->save();
        $subscription->items()->update([
            'stripe_product' => 'prod_demo_'.$plan->key,
            'stripe_price'   => $price,
            'quantity'       => $quantity,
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
     * Keeps the card's expiry with its brand and last four digits.
     */
    protected function fillPaymentMethodDetails(CashierPaymentMethod|PaymentMethod|null $paymentMethod): static
    {
        $method = $paymentMethod instanceof CashierPaymentMethod ? $paymentMethod->asStripePaymentMethod() : $paymentMethod;
        $card = $method?->type === 'card' ? $method->card : null;

        $this->forceFill([
            'pm_type'      => $card->brand ?? $method?->type,
            'pm_last_four' => $card->last4 ?? null,
            'pm_expires'   => $card !== null ? sprintf('%02d/%02d', $card->exp_month, $card->exp_year % 100) : null,
        ]);

        return $this;
    }

    // @kit admin
    private static function stripeDashboard(string $page): string
    {
        $test = str_contains((string) config('cashier.secret'), '_test_') ? 'test/' : '';

        return "https://dashboard.stripe.com/{$test}{$page}";
    }
    // @end

    /**
     * Runs a call to Stripe, and turns what can go wrong into a PaymentProblem the page shows.
     *
     * @template TResult
     *
     * @param  callable(): TResult  $call
     * @return TResult
     */
    private function askStripe(callable $call): mixed
    {
        try {
            return $call();
        } catch (IncompletePayment $exception) {
            // The bank asks to confirm, as with 3D Secure: Cashier's page does that, then comes back here.
            throw PaymentProblem::confirm(route('cashier.payment', [
                'id'       => $exception->payment->asStripePaymentIntent()->id,
                'redirect' => url()->previous(),
            ]));
        } catch (CardException $exception) {
            throw new PaymentProblem($exception->getError()->message ?? 'The card was declined.');
        } catch (ApiConnectionException $exception) {
            report($exception);

            throw PaymentProblem::because('Stripe could not be reached. Try again in a moment.', 'Stripe', $exception);
        } catch (ApiErrorException $exception) {
            report($exception);

            throw PaymentProblem::because('Stripe could not do that. Try again in a moment.', 'Stripe', $exception);
        }
    }

    /**
     * The address Stripe works the tax out from.
     *
     * @return array<string, string|null>
     */
    private static function stripeAddressOf(BillingDetails $details): array
    {
        return array_filter([
            'line1'   => $details->address ?: null,
            'city'    => $details->city ?: null,
            'country' => $details->country ?: null,
        ]);
    }

    /**
     * "20% off the first year", under the code in the summary.
     */
    private static function couponNote(Coupon $coupon, string $period): string
    {
        $off = $coupon->isPercentage() ? "{$coupon->percentOff()}% off" : "{$coupon->amountOff()} off";
        $months = $coupon->asStripeCoupon()->duration_in_months;

        return match ($coupon->duration()) {
            'forever'   => "{$off}, for good",
            'repeating' => "{$off} for {$months} months",
            default     => "{$off} the first ".($period === 'yearly' ? 'year' : 'month'),
        };
    }
}
