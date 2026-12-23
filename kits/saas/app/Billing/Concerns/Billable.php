<?php

namespace App\Billing\Concerns;

use App\Billing\Plan;
use Illuminate\Support\Str;
use Laravel\Cashier\Subscription;
use Laravel\Cashier\Billable as CashierBillable;

/**
 * Pays through Stripe with Laravel Cashier. The kit's other payment providers bring their own version of this file.
 */
trait Billable
{
    use CashierBillable, HasPlan;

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

    /**
     * A subscription for the demo data. Stripe never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats): void
    {
        $price = (string) $plan->priceId($period);

        $subscription = new Subscription([
            'type'          => 'default',
            'stripe_id'     => 'sub_demo_'.Str::lower(Str::random(14)),
            'stripe_status' => 'active',
            'stripe_price'  => $price,
            'quantity'      => $seats,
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
        Subscription::query()
            ->where('stripe_id', 'like', 'sub_demo_%')
            ->when($payer, fn ($query, self $payer) => $query->where($payer->getForeignKey(), $payer->getKey()))
            ->delete();
    }
}
