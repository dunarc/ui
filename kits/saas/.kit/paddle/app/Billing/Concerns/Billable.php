<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use App\Billing\BillingDetails;
use Laravel\Paddle\Subscription;
use Laravel\Paddle\Billable as PaddleBillable;

/**
 * Pays through Paddle with Laravel Cashier Paddle. The kit's other payment providers bring their own version of this file.
 *
 * Paddle's checkout overlay and webhooks come in the next step. Until then PaysLocally makes each change here.
 */
trait Billable
{
    use HasPlan, KeepsBillingRecords, PaddleBillable, PaysLocally;

    /**
     * The provider's name, as the pages say it: "Payments run through Paddle".
     */
    public static function billingProvider(): string
    {
        return 'Paddle';
    }

    public function paysLocally(): bool
    {
        return true;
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
     * Paddle keeps the card. The kit shows it once Paddle's webhooks are in, and the demo's card until then.
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    public function card(): ?array
    {
        return $this->onDemoSubscription() ? self::demoCard() : null;
    }

    public function previewCheckout(Plan $plan, string $period, int $seats, BillingDetails $details, ?string $code): Bill
    {
        return $this->previewLocalCheckout($plan, $period, $seats, $code);
    }

    public function startCheckout(Plan $plan, string $period, int $seats, ?string $code, string $doneUrl, string $backUrl): string
    {
        $this->checkoutLocally($plan, $period, $seats);

        return $doneUrl;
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

    public function buyAddOn(AddOn $addOn, int $quantity): void
    {
        $this->buyAddOnLocally($addOn, $quantity);
    }

    public function addOnCheckout(AddOn $addOn, int $quantity, string $doneUrl, string $backUrl): string
    {
        $this->buyAddOnLocally($addOn, $quantity);

        return $doneUrl;
    }

    public function cardPage(string $backUrl): ?string
    {
        return null;
    }

    public function retryPayment(): void
    {
        $this->retryLocally();
    }

    public function syncBillingDetails(): void
    {
        //
    }

    /**
     * A subscription for the demo data. Paddle never hears of it, and its ids say so.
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
    }

    protected function endLocalSubscriptionAt(?CarbonInterface $endsAt, ?string $reason): void
    {
        $this->subscription()?->forceFill([
            'ends_at'       => $endsAt,
            'cancel_reason' => $reason,
        ])->save();

        $this->unsetRelation('subscriptions');
    }
}
