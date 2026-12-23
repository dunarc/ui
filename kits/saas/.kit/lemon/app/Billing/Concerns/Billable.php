<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use App\Billing\Money;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Billing\PaymentStep;
use Illuminate\Support\Carbon;
use App\Billing\BillingDetails;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
use LemonSqueezy\Laravel\Customer;
use LemonSqueezy\Laravel\LemonSqueezy;
use LemonSqueezy\Laravel\Subscription;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use LemonSqueezy\Laravel\Exceptions\LemonSqueezyApiError;
use LemonSqueezy\Laravel\Billable as LemonSqueezyBillable;

/**
 * Pays through Lemon Squeezy with its Laravel package. The kit's other payment providers bring their own version of this file.
 *
 * Lemon Squeezy takes payments in its overlay over the page, and its webhook keeps the subscription, the invoices
 * and the card in step (app/Listeners/KeepLemonSqueezyRecords.php). Before the Lemon Squeezy keys are in .env,
 * and on the demo's subscription, PaysLocally makes each change here instead.
 */
trait Billable
{
    use HasPlan, KeepsBillingRecords, LemonSqueezyBillable, PaysLocally;

    /**
     * The provider's name, as the pages say it: "Payments run through Lemon Squeezy".
     */
    public static function billingProvider(): string
    {
        return 'Lemon Squeezy';
    }

    /**
     * Lemon Squeezy's customer for whoever pays: the package's own relation, with its type spelled out.
     *
     * @return MorphOne<Customer, $this>
     */
    public function customer(): MorphOne
    {
        return $this->morphOne(Customer::class, 'billable');
    }

    /**
     * Lemon Squeezy has no way to charge the card on file for a one-off payment, so add-ons are paid in its overlay.
     */
    public static function chargesCardOnFile(): bool
    {
        return false;
    }

    /**
     * True without the API key and the store's id.
     */
    public function paysLocally(): bool
    {
        $keys = filled(config('lemon-squeezy.api_key')) && filled(config('lemon-squeezy.store'));

        return ! $keys || $this->onDemoSubscription();
    }

    /**
     * The variant, which is Lemon Squeezy's word for a price.
     */
    public function subscribedPrice(): ?string
    {
        $subscription = $this->subscription();

        return $subscription?->valid() ? $subscription->variant_id : null;
    }

    /**
     * The kit keeps the seats in its own quantity column, from the subscription item the webhook sends.
     */
    public function subscribedSeats(): ?int
    {
        $subscription = $this->subscription();
        $quantity = $subscription?->valid() ? $subscription->getAttribute('quantity') : null;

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
     * The card Lemon Squeezy reports on the subscription, such as Visa •••• 4242. Lemon Squeezy doesn't say when it expires.
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    public function card(): ?array
    {
        $subscription = $this->subscription();

        if ($subscription === null || blank($subscription->card_last_four)) {
            return $this->onDemoSubscription() ? self::demoCard() : null;
        }

        return [
            'brand'   => (string) $subscription->card_brand,
            'last4'   => (string) $subscription->card_last_four,
            'expires' => null,
        ];
    }

    /**
     * What Checkout's summary shows, from a checkout Lemon Squeezy makes in preview mode: the tax for the country,
     * and the code.
     */
    public function previewCheckout(Plan $plan, string $period, int $seats, BillingDetails $details, ?string $code): Bill
    {
        if ($this->paysLocally()) {
            return $this->previewLocalCheckout($plan, $period, $seats, $code);
        }

        $discount = $code !== null ? $this->findDiscount($code) : null;
        $checkout = $this->lemonCheckout(
            (string) $plan->priceId($period),
            $plan->perSeat() ? $seats : 1,
            $details,
            $discount !== null ? $code : null,
            preview: true,
        );
        $preview = $checkout['preview'] ?? [];
        $subtotal = (int) ($preview['subtotal'] ?? 0);
        $off = (int) ($preview['discount_total'] ?? 0);
        $tax = (int) ($preview['tax'] ?? 0);
        $rate = $subtotal - $off > 0 ? $tax / ($subtotal - $off) : 0;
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

        // The next payment loses a discount that was for the first one, or for a few months, only.
        $kept = ($discount['duration'] ?? null) === 'forever' ? $off : 0;

        return new Bill(
            lines: $lines,
            due: (int) ($preview['total'] ?? 0),
            currency: config()->string('billing.currency'),
            then: (int) round(($subtotal - $kept) * (1 + $rate)),
            from: self::periodFrom(now()->toImmutable(), $period),
            // Without a country, Lemon Squeezy works the tax out in its overlay.
            taxLater: blank($details->country),
            code: $discount !== null ? $code : null,
            codeError: $code !== null && $discount === null ? 'This code does not work. Check it and try again.' : null,
        );
    }

    /**
     * Lemon Squeezy's overlay, opened with the plan, the seats, the code and the billing details filled in.
     */
    public function startCheckout(Plan $plan, string $period, int $seats, ?string $code, string $doneUrl, string $backUrl): PaymentStep
    {
        if ($this->paysLocally()) {
            $this->checkoutLocally($plan, $period, $seats);

            return PaymentStep::page($doneUrl);
        }

        $checkout = $this->lemonCheckout(
            (string) $plan->priceId($period),
            $plan->perSeat() ? $seats : 1,
            $this->billingDetails('', ''),
            $code,
            custom: ['subscription_type' => Subscription::DEFAULT_TYPE],
        );

        return self::lemonOverlay('Waiting for Lemon Squeezy to confirm the payment', $doneUrl, $checkout);
    }

    /**
     * What a change costs today. Lemon Squeezy has no preview of a change, so the kit works it out to the day, as
     * Lemon Squeezy does when it charges the difference.
     */
    public function previewChange(Plan $plan, string $period, int $seats): Bill
    {
        return $this->previewLocalChange($plan, $period, $seats);
    }

    /**
     * Moves to another plan, period or number of seats, and charges the difference to the day at once. The plan
     * and the seats are two changes at Lemon Squeezy: the variant of the subscription, and the quantity of its item.
     */
    public function changePlan(Plan $plan, string $period, int $seats): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            $this->changePlanLocally($plan, $period, $seats);

            return;
        }

        $variant = (string) $plan->priceId($period);
        $quantity = $plan->perSeat() ? $seats : 1;

        $id = $subscription->lemon_squeezy_id;
        $item = $subscription->getAttribute('item_id');

        if ($subscription->variant_id !== $variant) {
            $change = [
                'data' => [
                    'type'       => 'subscriptions',
                    'id'         => $id,
                    'attributes' => [
                        'variant_id'          => (int) $variant,
                        'invoice_immediately' => true,
                    ],
                ],
            ];
            $changed = $this->askLemonSqueezy(fn () => LemonSqueezy::api('PATCH', "subscriptions/{$id}", $change)['data']);

            $subscription->sync($changed['attributes']);
        }

        if ($item !== null && (int) $subscription->getAttribute('quantity') !== $quantity) {
            $change = [
                'data' => [
                    'type'       => 'subscription-items',
                    'id'         => (string) $item,
                    'attributes' => [
                        'quantity'            => $quantity,
                        'invoice_immediately' => true,
                    ],
                ],
            ];

            $this->askLemonSqueezy(fn () => LemonSqueezy::api('PATCH', "subscription-items/{$item}", $change));
        }

        $subscription->forceFill(['quantity' => $quantity])->save();
        $this->unsetRelation('subscriptions');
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

        $this->askLemonSqueezy(fn () => $subscription->cancel());
        $subscription->forceFill(['cancel_reason' => $reason])->save();
    }

    public function resumePlan(): void
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            $this->resumeLocally();

            return;
        }

        $this->askLemonSqueezy(fn () => $subscription->resume());
        $subscription->forceFill(['cancel_reason' => null])->save();
    }

    /**
     * Only for paying locally: Lemon Squeezy takes every one-off payment in its overlay, through addOnCheckout().
     */
    public function buyAddOn(AddOn $addOn, int $quantity): bool
    {
        if (! $this->paysLocally()) {
            throw new PaymentProblem('Lemon Squeezy takes this payment on its own page.');
        }

        $this->buyAddOnLocally($addOn, $quantity);

        return true;
    }

    /**
     * Lemon Squeezy's overlay for an add-on. The webhook keeps the add-on once it is paid.
     */
    public function addOnCheckout(AddOn $addOn, int $quantity, string $doneUrl, string $backUrl): PaymentStep
    {
        $checkout = $this->lemonCheckout((string) $addOn->priceId(), $quantity, $this->billingDetails('', ''));

        return self::lemonOverlay('Waiting for Lemon Squeezy to confirm the payment', $doneUrl, $checkout);
    }

    /**
     * Lemon Squeezy's form for changing the card of the plan, or null when there is no plan to change it on.
     */
    public function cardPage(string $backUrl): ?PaymentStep
    {
        $subscription = $this->subscription();

        if ($this->paysLocally() || $subscription === null) {
            return null;
        }

        $url = $this->askLemonSqueezy(fn () => $subscription->updatePaymentMethodUrl());

        return PaymentStep::overlay('lemon', 'Waiting for Lemon Squeezy to save the card', $backUrl, ['url' => $url]);
    }

    /**
     * Lemon Squeezy can't be asked to try a failed payment again at once. Its card form asks for the card instead,
     * and Lemon Squeezy then takes the payment that is due.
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
     * Lemon Squeezy's invoice or receipt, which the webhook keeps with the invoice.
     */
    public function invoicePdf(BillingInvoice $invoice): ?string
    {
        return $invoice->pdf_url;
    }

    /**
     * Gives Lemon Squeezy's customer the billing name and email, which its receipts use.
     */
    public function syncBillingDetails(): void
    {
        $customer = $this->customer?->lemon_squeezy_id;

        if ($customer === null || $this->paysLocally()) {
            return;
        }

        $change = [
            'data' => [
                'type'       => 'customers',
                'id'         => (string) $customer,
                'attributes' => [
                    'name'  => $this->lemonSqueezyName(),
                    'email' => $this->lemonSqueezyEmail(),
                ],
            ],
        ];

        $this->askLemonSqueezy(fn () => LemonSqueezy::api('PATCH', "customers/{$customer}", $change));
    }

    /**
     * The name on Lemon Squeezy's receipts: the billing name, or the payer's own.
     */
    public function lemonSqueezyName(): ?string
    {
        return $this->getAttribute('billing_name') ?: $this->getAttribute('name');
    }

    public function lemonSqueezyEmail(): ?string
    {
        return $this->getAttribute('billing_email') ?: $this->getAttribute('email');
    }

    public function lemonSqueezyCountry(): ?string
    {
        return $this->getAttribute('billing_country');
    }

    public function lemonSqueezyTaxNumber(): ?string
    {
        return $this->getAttribute('billing_tax_id');
    }

    /**
     * A subscription for the demo data, and for paying locally. Lemon Squeezy never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats, ?CarbonInterface $renewsAt = null): void
    {
        $subscription = new Subscription([
            'type'             => Subscription::DEFAULT_TYPE,
            'lemon_squeezy_id' => 'sub_demo_'.Str::lower(Str::random(14)),
            'status'           => Subscription::STATUS_ACTIVE,
            'product_id'       => 'demo_'.$plan->key,
            'variant_id'       => (string) $plan->priceId($period),
            'quantity'         => $seats,
            'renews_at'        => $renewsAt ?? self::periodFrom(now()->toImmutable(), $period),
        ]);

        $this->subscriptions()->save($subscription);

        // Anything that read the subscriptions before sees the new one.
        $this->unsetRelation('subscriptions');
    }

    public function onDemoSubscription(): bool
    {
        return str_starts_with((string) $this->subscription()?->lemon_squeezy_id, 'sub_demo_');
    }

    /**
     * Ends the demo's subscriptions: this payer's, or everyone's.
     */
    public static function endDemoSubscriptions(?self $payer = null): void
    {
        Subscription::query()
            ->where('lemon_squeezy_id', 'like', 'sub_demo_%')
            ->when($payer, fn ($query, self $payer) => $query->whereMorphedTo('billable', $payer))
            ->delete();
    }

    protected function updateLocalSubscription(Plan $plan, string $period, int $seats, CarbonInterface $renewsAt): void
    {
        $this->subscription()?->forceFill([
            'product_id'    => 'demo_'.$plan->key,
            'variant_id'    => (string) $plan->priceId($period),
            'quantity'      => $plan->perSeat() ? $seats : 1,
            'status'        => Subscription::STATUS_ACTIVE,
            'renews_at'     => $renewsAt,
            'ends_at'       => null,
            'cancel_reason' => null,
        ])->save();

        $this->unsetRelation('subscriptions');
    }

    /**
     * Lemon Squeezy marks a cancelled subscription by its status, as well as the day it ends.
     */
    protected function endLocalSubscriptionAt(?CarbonInterface $endsAt, ?string $reason): void
    {
        $this->subscription()?->forceFill([
            'status'        => $endsAt !== null ? Subscription::STATUS_CANCELLED : Subscription::STATUS_ACTIVE,
            'ends_at'       => $endsAt,
            'cancel_reason' => $reason,
        ])->save();

        $this->unsetRelation('subscriptions');
    }

    /**
     * Makes a checkout at Lemon Squeezy for one variant and its quantity, and gives back its attributes: the url to
     * open, or in preview mode what it comes to. The package's own checkout has no quantity, so the kit asks the
     * API itself.
     *
     * @param  array<string, string>  $custom
     * @return array<string, mixed>
     */
    private function lemonCheckout(
        string $variant,
        int $quantity,
        BillingDetails $details,
        ?string $code = null,
        array $custom = [],
        bool $preview = false,
    ): array {
        $data = array_filter([
            'email'              => $this->lemonSqueezyEmail(),
            'name'               => $this->lemonSqueezyName(),
            'billing_address'    => array_filter(['country' => $details->country]),
            'tax_number'         => $this->lemonSqueezyTaxNumber(),
            'discount_code'      => $code,
            'variant_quantities' => [
                [
                    'variant_id' => (int) $variant,
                    'quantity'   => $quantity,
                ],
            ],
        ]);
        // The webhook finds whoever pays from these.
        $data['custom'] = [
            ...$custom,
            'billable_id'   => (string) $this->getKey(),
            'billable_type' => $this->getMorphClass(),
        ];
        $payload = [
            'data' => [
                'type'          => 'checkouts',
                'attributes'    => [
                    'checkout_data'    => $data,
                    'checkout_options' => ['embed' => true],
                    'preview'          => $preview,
                ],
                'relationships' => [
                    'store'   => [
                        'data' => [
                            'type' => 'stores',
                            'id'   => config()->string('lemon-squeezy.store'),
                        ],
                    ],
                    'variant' => [
                        'data' => [
                            'type' => 'variants',
                            'id'   => $variant,
                        ],
                    ],
                ],
            ],
        ];

        return $this->askLemonSqueezy(fn () => LemonSqueezy::api('POST', 'checkouts', $payload)['data']['attributes']);
    }

    /**
     * The overlay for a checkout Lemon Squeezy made.
     *
     * @param  array<string, mixed>  $checkout
     */
    private static function lemonOverlay(string $waiting, string $done, array $checkout): PaymentStep
    {
        return PaymentStep::overlay('lemon', $waiting, $done, ['url' => (string) ($checkout['url'] ?? '')]);
    }

    /**
     * A published discount of the store with this code, as Lemon Squeezy has it, or null when there is none.
     * Lemon Squeezy can't look a code up, so the kit reads the store's discounts.
     *
     * @return array<string, mixed>|null
     */
    private function findDiscount(string $code): ?array
    {
        $query = [
            'filter[store_id]' => config()->string('lemon-squeezy.store'),
            'page[size]'       => 100,
        ];
        $discounts = $this->askLemonSqueezy(fn () => LemonSqueezy::api('GET', 'discounts', $query)['data'] ?? []);

        foreach ($discounts as $discount) {
            $found = $discount['attributes'] ?? [];

            if (strcasecmp((string) ($found['code'] ?? ''), $code) === 0 && ($found['status'] ?? '') === 'published') {
                return $found;
            }
        }

        return null;
    }

    /**
     * "20% off the first year", under the code in the summary.
     *
     * @param  array<string, mixed>  $discount
     */
    private static function discountNote(array $discount, string $period): string
    {
        $amount = (int) ($discount['amount'] ?? 0);
        $off = ($discount['amount_type'] ?? '') === 'percent' ? "{$amount}% off" : Money::format($amount).' off';
        $months = (int) ($discount['duration_in_months'] ?? 1);

        return match ($discount['duration'] ?? 'once') {
            'forever'   => "{$off}, for good",
            'repeating' => "{$off} for {$months} ".Str::plural('month', $months),
            default     => "{$off} the first ".($period === 'yearly' ? 'year' : 'month'),
        };
    }

    /**
     * Runs a call to Lemon Squeezy, and turns what can go wrong into a PaymentProblem the page shows.
     *
     * @template TResult
     *
     * @param  callable(): TResult  $call
     * @return TResult
     */
    private function askLemonSqueezy(callable $call): mixed
    {
        try {
            return $call();
        } catch (LemonSqueezyApiError $exception) {
            report($exception);

            throw new PaymentProblem('Lemon Squeezy could not make this change. Try again in a moment.');
        } catch (ConnectionException $exception) {
            report($exception);

            throw new PaymentProblem('Lemon Squeezy could not be reached. Try again in a moment.');
        }
    }
}
