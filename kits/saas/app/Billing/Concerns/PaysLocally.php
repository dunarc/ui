<?php

namespace App\Billing\Concerns;

use App\Billing\Bill;
use App\Billing\Plan;
use App\Billing\AddOn;
use App\Billing\Money;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Billing\PaymentProblem;
use Illuminate\Support\Facades\Log;

/**
 * Billing without a payment provider: before its keys are in .env, and on the demo's subscription. Each change
 * is made here and nothing is charged, so every billing screen can be tried before any setup. In production, missing
 * keys refuse the change instead, so nobody gets a paid plan for free.
 */
trait PaysLocally
{
    /**
     * True when no payment provider is asked: no keys yet, or the demo's subscription.
     */
    abstract public function paysLocally(): bool;

    /**
     * True once the payment provider's keys are in .env.
     */
    abstract public static function hasProviderKeys(): bool;

    /**
     * A subscription for the demo data, which the provider never hears of. It renews a period from now, or on the
     * day given.
     */
    abstract public function startDemoSubscription(Plan $plan, string $period, int $seats, ?CarbonInterface $renewsAt = null): void;

    /**
     * When the paid period ends and the next payment is due, or null without a subscription.
     */
    abstract public function renewsAt(): ?CarbonInterface;

    /**
     * Puts the running subscription on another plan, period or number of seats, until the given date.
     */
    abstract protected function updateLocalSubscription(Plan $plan, string $period, int $seats, CarbonInterface $renewsAt): void;

    /**
     * Sets when the running subscription ends, or null to keep it going.
     */
    abstract protected function endLocalSubscriptionAt(?CarbonInterface $endsAt, ?string $reason): void;

    protected function previewLocalCheckout(Plan $plan, string $period, int $seats, ?string $code): Bill
    {
        $total = $plan->total($period, $seats);

        return new Bill(
            lines: [
                [
                    'kind'   => 'item',
                    'label'  => self::itemLine($plan, $period, $seats),
                    'amount' => $total,
                ],
            ],
            due: $total,
            currency: config()->string('billing.currency'),
            then: $total,
            from: self::periodFrom(CarbonImmutable::now(), $period),
            codeError: $code !== null ? 'Codes are checked by the payment provider. Add its keys to .env to use them.' : null,
        );
    }

    /**
     * Starts the plan at once, with a paid invoice, as the provider's webhook would.
     */
    protected function checkoutLocally(Plan $plan, string $period, int $seats): void
    {
        $this->refuseWithoutKeys();

        $this->startDemoSubscription($plan, $period, $seats);
        $this->updateLocalSubscription($plan, $period, $seats, self::periodFrom(CarbonImmutable::now(), $period));

        $this->recordInvoice([
            'description' => self::invoiceLine($plan, $period, $seats),
            'amount'      => $plan->total($period, $seats),
            'status'      => 'paid',
            'paid_at'     => now(),
        ]);
    }

    /**
     * What a change costs today, worked out to the day: the new plan for the days left, less the unused part of
     * the current one. A new period starts today, and the same period keeps its renewal date.
     */
    protected function previewLocalChange(Plan $plan, string $period, int $seats): Bill
    {
        $now = CarbonImmutable::now();
        $current = $this->plan();
        $currentPeriod = $this->billingPeriod() ?? $period;
        $currentTotal = $current->total($currentPeriod, $this->subscribedSeats() ?? 1);
        $renews = CarbonImmutable::instance($this->renewsAt() ?? self::periodFrom($now, $currentPeriod));
        $started = $currentPeriod === 'yearly' ? $renews->subYear() : $renews->subMonth();
        $share = max(0, $now->diffInDays($renews)) / max(1, $started->diffInDays($renews));
        $unused = (int) round($currentTotal * $share);
        $span = self::span($now, $renews);
        $total = $plan->total($period, $seats);

        if ($period !== $currentPeriod) {
            $lines = [
                [
                    'kind'   => 'item',
                    'label'  => self::itemLine($plan, $period, $seats),
                    'amount' => $total,
                ],
            ];
            $due = $total - $unused;
            $from = self::periodFrom($now, $period);
        } else {
            $new = (int) round($total * $share);
            $lines = [
                [
                    'kind'   => 'item',
                    'label'  => "{$plan->name()}, {$span}",
                    'amount' => $new,
                ],
            ];
            $due = $new - $unused;
            $from = $renews;
        }

        $lines[] = [
            'kind'   => 'credit',
            'label'  => "Unused {$current->name()}, {$span}",
            'amount' => -$unused,
        ];

        return new Bill(
            lines: $lines,
            due: max(0, $due),
            currency: config()->string('billing.currency'),
            then: $total,
            from: $from,
        );
    }

    protected function changePlanLocally(Plan $plan, string $period, int $seats): void
    {
        $this->refuseWithoutKeys();

        $bill = $this->previewLocalChange($plan, $period, $seats);
        $renews = CarbonImmutable::instance($bill->from ?? self::periodFrom(CarbonImmutable::now(), $period));
        // Named before the change, while the current seats and plan are still on record.
        $description = $this->changeLine($plan, $period, $seats, $renews);

        $this->updateLocalSubscription($plan, $period, $seats, $renews);

        if ($bill->due > 0) {
            $this->recordInvoice([
                'description' => $description,
                'amount'      => $bill->due,
                'status'      => 'paid',
                'paid_at'     => now(),
            ]);
        }
    }

    protected function cancelLocally(?string $reason): void
    {
        $this->endLocalSubscriptionAt($this->renewsAt() ?? now(), $reason);
    }

    protected function resumeLocally(): void
    {
        $this->refuseWithoutKeys();

        $this->endLocalSubscriptionAt(null, null);
    }

    /**
     * The card the demo data shows, as no provider holds one for it.
     *
     * @return array{brand: string, last4: string, expires: string}
     */
    protected static function demoCard(): array
    {
        return [
            'brand'   => 'visa',
            'last4'   => '4242',
            'expires' => '08/28',
        ];
    }

    /**
     * The failed payment goes through, as if the bank said yes this time.
     */
    protected function retryLocally(): void
    {
        $this->refuseWithoutKeys();

        $this->failedInvoice()?->forceFill([
            'status'          => 'paid',
            'next_attempt_at' => null,
            'paid_at'         => now(),
        ])->save();
    }

    protected function buyAddOnLocally(AddOn $addOn, int $quantity): void
    {
        $this->refuseWithoutKeys();

        $this->recordAddOn($addOn, $quantity);
        $this->recordInvoice([
            'description' => $addOn->describe($quantity),
            'amount'      => $addOn->amount() * $quantity,
            'one_off'     => true,
            'status'      => 'paid',
            'paid_at'     => now(),
        ]);
    }

    /**
     * "5 seats × $288.00 a year", or "Pro, a year" on a flat plan.
     */
    protected static function itemLine(Plan $plan, string $period, int $seats): string
    {
        $price = Money::format($plan->price($period) ?? 0).' '.Money::per($period);

        return $plan->perSeat() ?
            "{$seats} ".($seats === 1 ? 'seat' : 'seats')." × {$price}" :
            "{$plan->name()}, {$price}";
    }

    /**
     * "Pro yearly, 8 seats", as the board's invoices read.
     */
    protected static function invoiceLine(Plan $plan, string $period, int $seats): string
    {
        $line = "{$plan->name()} {$period}";

        return $plan->perSeat() ? "{$line}, {$seats} ".Str::plural('seat', $seats) : $line;
    }

    /**
     * "2 more seats, until Jan 15", or "Business yearly, 10 seats, until Jan 15" for a new plan.
     */
    protected function changeLine(Plan $plan, string $period, int $seats, CarbonInterface $until): string
    {
        $more = $seats - ($this->subscribedSeats() ?? $seats);
        $date = $until->format('M j');

        if ($plan->key === $this->plan()->key && $period === $this->billingPeriod() && $more > 0) {
            return "{$more} more ".($more === 1 ? 'seat' : 'seats').", until {$date}";
        }

        return self::invoiceLine($plan, $period, $seats).", until {$date}";
    }

    protected static function periodFrom(CarbonImmutable $start, string $period): CarbonImmutable
    {
        return $period === 'yearly' ? $start->addYear() : $start->addMonth();
    }

    /**
     * Stops a live app from giving away what should be paid for. The log tells the app's owner why.
     */
    private function refuseWithoutKeys(): void
    {
        if (! app()->isProduction() || static::hasProviderKeys()) {
            return;
        }

        Log::error('A payment was refused, because the keys of '.static::billingProvider().' are missing from .env.');

        throw new PaymentProblem('Payments are not set up here yet. Nothing was changed or charged.');
    }

    /**
     * "Dec 16 to Jan 15".
     */
    private static function span(CarbonInterface $from, CarbonInterface $to): string
    {
        return $from->format('M j').' to '.$to->format('M j');
    }
}
