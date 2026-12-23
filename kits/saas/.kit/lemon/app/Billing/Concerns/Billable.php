<?php

namespace App\Billing\Concerns;

use App\Billing\Plan;
use Illuminate\Support\Str;
use LemonSqueezy\Laravel\Subscription;
use LemonSqueezy\Laravel\Billable as LemonSqueezyBillable;

/**
 * Pays through Lemon Squeezy with its Laravel package. The kit's other payment providers bring their own version of this file.
 */
trait Billable
{
    use HasPlan, LemonSqueezyBillable;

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

    /**
     * A subscription for the demo data. Lemon Squeezy never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats): void
    {
        $subscription = new Subscription([
            'type'             => Subscription::DEFAULT_TYPE,
            'lemon_squeezy_id' => 'sub_demo_'.Str::lower(Str::random(14)),
            'status'           => Subscription::STATUS_ACTIVE,
            'product_id'       => 'demo_'.$plan->key,
            'variant_id'       => (string) $plan->priceId($period),
            'quantity'         => $seats,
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
}
