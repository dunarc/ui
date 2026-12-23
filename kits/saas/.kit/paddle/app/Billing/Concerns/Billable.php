<?php

namespace App\Billing\Concerns;

use App\Billing\Plan;
use Illuminate\Support\Str;
use Laravel\Paddle\Subscription;
use Laravel\Paddle\Billable as PaddleBillable;

/**
 * Pays through Paddle with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 */
trait Billable
{
    use HasPlan, PaddleBillable;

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

    /**
     * A subscription for the demo data. Paddle never hears of it, and its ids say so.
     */
    public function startDemoSubscription(Plan $plan, string $period, int $seats): void
    {
        $subscription = new Subscription([
            'type'      => 'default',
            'paddle_id' => 'sub_demo_'.Str::lower(Str::random(14)),
            'status'    => Subscription::STATUS_ACTIVE,
        ]);
        $this->subscriptions()->save($subscription);

        $subscription->items()->create([
            'product_id' => 'pro_demo_'.$plan->key,
            'price_id'   => (string) $plan->priceId($period),
            'status'     => 'active',
            'quantity'   => $seats,
        ]);

        // Anything that read the subscriptions before sees the new one.
        $this->unsetRelation('subscriptions');
    }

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
                $subscription->items()->delete();
                $subscription->delete();
            });
    }
}
