<?php

namespace App\Listeners;

use App\Models\Team;
use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use Illuminate\Support\Carbon;
use App\Notifications\PaymentFailed;
use LemonSqueezy\Laravel\Subscription;
use Illuminate\Database\Eloquent\Model;
use LemonSqueezy\Laravel\Events\OrderCreated;
use LemonSqueezy\Laravel\Events\SubscriptionCreated;
use LemonSqueezy\Laravel\Events\SubscriptionUpdated;
use LemonSqueezy\Laravel\Events\SubscriptionPaymentFailed;
use LemonSqueezy\Laravel\Events\SubscriptionPaymentSuccess;
use LemonSqueezy\Laravel\Events\SubscriptionPaymentRecovered;

/**
 * Lemon Squeezy's webhook, through the events its package sends. The package keeps the subscription in step; this
 * adds what the kit shows: the seats, invoices, add-ons, and a note to owners and admins when a payment fails.
 */
class KeepLemonSqueezyRecords
{
    /**
     * @return array<class-string, string>
     */
    public function subscribe(): array
    {
        return [
            SubscriptionCreated::class          => 'keepSeats',
            SubscriptionUpdated::class          => 'keepSeats',
            SubscriptionPaymentSuccess::class   => 'paid',
            SubscriptionPaymentRecovered::class => 'paid',
            SubscriptionPaymentFailed::class    => 'failed',
            OrderCreated::class                 => 'ordered',
        ];
    }

    /**
     * The seats are the quantity of the subscription's item, which the package doesn't keep.
     */
    public function keepSeats(SubscriptionCreated|SubscriptionUpdated $event): void
    {
        $item = $event->payload['data']['attributes']['first_subscription_item'] ?? null;

        if (! is_array($item)) {
            return;
        }

        $event->subscription->forceFill([
            'quantity' => max(1, (int) ($item['quantity'] ?? 1)),
            'item_id'  => (string) $item['id'],
        ])->save();
    }

    /**
     * A payment for the plan that went through, or one that had failed before.
     */
    public function paid(SubscriptionPaymentSuccess|SubscriptionPaymentRecovered $event): void
    {
        $payer = self::payer($event->billable);
        $invoice = $event->payload['data'];

        $payer?->recordInvoice([
            ...self::invoiceFields($invoice, $event->subscription),
            'status'          => 'paid',
            'next_attempt_at' => null,
            'paid_at'         => Carbon::parse($invoice['attributes']['updated_at'] ?? 'now'),
        ]);
    }

    /**
     * A renewal that did not go through. Lemon Squeezy tries again on its own. Owners and admins hear of it once.
     */
    public function failed(SubscriptionPaymentFailed $event): void
    {
        $payer = self::payer($event->billable);

        if ($payer === null) {
            return;
        }

        $invoice = $event->payload['data'];
        $before = $payer->billingInvoices()->where('provider_id', 'invoice:'.$invoice['id'])->first();
        $record = $payer->recordInvoice([
            ...self::invoiceFields($invoice, $event->subscription),
            'status'          => 'failed',
            'attempts'        => ($before->attempts ?? 0) + 1,
            'next_attempt_at' => null,
        ]);

        if ($before?->status === 'failed') {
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
     * An add-on paid in the overlay. Orders for the plan are left to the subscription's own invoices.
     */
    public function ordered(OrderCreated $event): void
    {
        $payer = self::payer($event->billable);
        $order = $event->payload['data'];
        $item = $order['attributes']['first_order_item'] ?? [];
        $addOn = AddOn::forPrice((string) ($item['variant_id'] ?? ''));

        if ($payer === null || $addOn === null) {
            return;
        }

        $quantity = max(1, (int) ($item['quantity'] ?? 1));

        $payer->recordAddOn($addOn, $quantity, 'order:'.$order['id']);
        $payer->recordInvoice([
            'provider_id' => 'order:'.$order['id'],
            'number'      => (string) ($order['attributes']['order_number'] ?? $order['id']),
            'description' => $addOn->describe($quantity),
            'amount'      => (int) ($order['attributes']['total'] ?? 0),
            'currency'    => strtolower((string) ($order['attributes']['currency'] ?? config('billing.currency'))),
            'one_off'     => true,
            'status'      => 'paid',
            'pdf_url'     => $order['attributes']['urls']['receipt'] ?? null,
            'paid_at'     => Carbon::parse($order['attributes']['created_at'] ?? 'now'),
        ]);
    }

    // @kit !teams
    private static function payer(Model $billable): ?User
    {
        return $billable instanceof User ? $billable : null;
    }

    // @else
    private static function payer(Model $billable): ?Team
    {
        return $billable instanceof Team ? $billable : null;
    }
    // @end

    /**
     * What the Invoices table shows for one of Lemon Squeezy's subscription invoices.
     *
     * @param  array<string, mixed>  $invoice
     * @return array<string, mixed>
     */
    private static function invoiceFields(array $invoice, Subscription $subscription): array
    {
        $attributes = $invoice['attributes'] ?? [];

        return [
            'provider_id' => 'invoice:'.$invoice['id'],
            'description' => self::subscriptionLine($subscription, (string) ($attributes['billing_reason'] ?? '')),
            'amount'      => (int) ($attributes['total'] ?? 0),
            'currency'    => strtolower((string) ($attributes['currency'] ?? config('billing.currency'))),
            'one_off'     => false,
            'pdf_url'     => $attributes['urls']['invoice_url'] ?? null,
        ];
    }

    /**
     * "Pro yearly, 8 seats", with "until Jan 15" when it pays for a change part way through the period.
     */
    private static function subscriptionLine(Subscription $subscription, string $reason): string
    {
        $found = Plans::forPrice((string) $subscription->variant_id);

        if ($found === null) {
            return 'Subscription';
        }

        [$plan, $period] = $found;
        $seats = max(1, (int) $subscription->getAttribute('quantity'));
        $text = $plan->perSeat() ? "{$plan->name()} {$period}, {$seats} seats" : "{$plan->name()} {$period}";

        return $reason === 'updated' && $subscription->renews_at !== null ?
            $text.', until '.$subscription->renews_at->format('M j') :
            $text;
    }
}
