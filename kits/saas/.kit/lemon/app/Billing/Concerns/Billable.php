<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Billing\PaymentStep;
use Illuminate\Support\Carbon;
use App\Billing\BillingDetails;
use App\Billing\BillingInvoice;
use LemonSqueezy\Laravel\Subscription;
use LemonSqueezy\Laravel\Billable as LemonSqueezyBillable;

/**
 * Pays through Lemon Squeezy with its Laravel package. The kit's other payment providers bring their own version of this file.
 *
 * Lemon Squeezy's checkout overlay and webhooks come in a later step. Until then PaysLocally makes each change here.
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

    public function paysLocally(): bool
    {
        return true;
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
     * The card Lemon Squeezy reports on the subscription, such as Visa •••• 4242.
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    public function card(): ?array
    {
        $subscription = $this->subscription();

        if (blank($subscription?->card_last_four)) {
            return $this->onDemoSubscription() ? self::demoCard() : null;
        }

        return [
            'brand'   => (string) $subscription->card_brand,
            'last4'   => (string) $subscription->card_last_four,
            'expires' => null,
        ];
    }

    public function previewCheckout(Plan $plan, string $period, int $seats, BillingDetails $details, ?string $code): Bill
    {
        return $this->previewLocalCheckout($plan, $period, $seats, $code);
    }

    public function startCheckout(Plan $plan, string $period, int $seats, ?string $code, string $doneUrl, string $backUrl): PaymentStep
    {
        $this->checkoutLocally($plan, $period, $seats);

        return PaymentStep::page($doneUrl);
    }

    public function previewChange(Plan $plan, string $period, int $seats): Bill
    {
        return $this->previewLocalChange($plan, $period, $seats);
    }

    public function changePlan(Plan $plan, string $period, int $seats): void
    {
        $this->changePlanLocally($plan, $period, $seats);
    }

    public function cancelPlan(?string $reason): void
    {
        $this->cancelLocally($reason);
    }

    public function resumePlan(): void
    {
        $this->resumeLocally();
    }

    public function buyAddOn(AddOn $addOn, int $quantity): bool
    {
        $this->buyAddOnLocally($addOn, $quantity);

        return true;
    }

    public function addOnCheckout(AddOn $addOn, int $quantity, string $doneUrl, string $backUrl): PaymentStep
    {
        $this->buyAddOnLocally($addOn, $quantity);

        return PaymentStep::page($doneUrl);
    }

    public function cardPage(string $backUrl): ?PaymentStep
    {
        return null;
    }

    public function retryPayment(): ?PaymentStep
    {
        $this->retryLocally();

        return null;
    }

    public function invoicePdf(BillingInvoice $invoice): ?string
    {
        return $invoice->pdf_url;
    }

    public function syncBillingDetails(): void
    {
        //
    }

    /**
     * A subscription for the demo data. Lemon Squeezy never hears of it, and its ids say so.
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
}
