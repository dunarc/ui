<?php

namespace App\Billing\Concerns;

use App\Billing\Plan;
use App\Billing\Money;
use App\Billing\Plans;
use App\Enums\HelpAction;
use App\Billing\PlanChange;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use App\Billing\BillingInvoice;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * The owner admin's side of whoever pays: the record of their plan changes, which the revenue is counted from, more
 * time from an admin, and the panel with their plan, payments and what an admin can do.
 */
trait HelpedByAdmins
{
    /**
     * What the payment provider lets an admin do from here: HelpAction::Retry and HelpAction::Discount.
     *
     * @return list<HelpAction>
     */
    abstract public static function providerHelp(): array;

    /**
     * Whether a payment can be given back from here.
     */
    abstract public static function canRefund(): bool;

    /**
     * Gives back part of a payment, or all of it, to the card it was paid with. Returns the address of the credit
     * note, when the provider makes one.
     */
    abstract public function refund(BillingInvoice $invoice, int $amount): ?string;

    /**
     * Takes a percentage off the next payment.
     */
    abstract public function discountNextPayment(int $percent): void;

    /**
     * A payment's page in the provider's dashboard, or null for one the provider does not know.
     */
    abstract public static function paymentUrl(BillingInvoice $invoice): ?string;

    /**
     * Their page in the provider's dashboard, or null when the provider does not know them.
     */
    abstract public function providerUrl(): ?string;

    /**
     * Newest first.
     *
     * @return HasMany<PlanChange, $this>
     */
    public function planChanges(): HasMany
    {
        return $this->hasMany(PlanChange::class, $this->getForeignKey())->latest()->latest('id');
    }

    /**
     * What the running subscription brings in a month, a twelfth of a yearly plan. Discounts and tax are not in it.
     */
    public function monthlyRevenue(): int
    {
        $price = $this->subscribedPrice();
        $paid = $price !== null ? Plans::forPrice($price) : null;

        if ($paid === null) {
            return 0;
        }

        [$plan, $period] = $paid;
        $total = $plan->total($period, $this->subscribedSeats() ?? 1);

        return $period === 'yearly' ? (int) round($total / 12) : $total;
    }

    /**
     * What the next renewal costs, or 0 without a running plan.
     */
    public function nextPayment(): int
    {
        $period = $this->billingPeriod();

        return $period !== null ? $this->plan()->total($period, $this->subscribedSeats() ?? 1) : 0;
    }

    /**
     * Adds a row to the plan changes when the plan or what it brings in is not what the last row says. Safe to call
     * at any time: the webhooks do after each change, and a daily command catches plans that ran out in between.
     */
    public function recordPlanChange(?CarbonInterface $at = null): void
    {
        // Read again, as the subscription was often changed through another copy of it.
        $this->unsetRelation('subscriptions');

        $monthly = $this->monthlyRevenue();

        $this->savePlanChange($monthly > 0 ? $this->plan()->key : null, $monthly, $at);
    }

    /**
     * Adds the last row to the plan changes, as whoever pays is being deleted.
     */
    public function endPlanChanges(): void
    {
        $this->savePlanChange(null, 0);
    }

    /**
     * Keeps their plan on for some days more, whether or not a payment goes through. The days count from the end of
     * the trial, of a cancelled plan or of the time they were given before, or from today.
     */
    public function giveMoreTime(int $days): CarbonInterface
    {
        $plan = $this->plan();
        $trial = $this->onFreeTrial() ? $this->getAttribute('trial_ends_at') : null;
        $until = collect([now(), $trial, $this->endsAt(), $this->extraTimeUntil()])
            ->filter()
            ->map(fn (mixed $date): Carbon => Carbon::parse($date))
            ->max()
            ->copy()
            ->addDays($days);

        $this->forceFill([
            'grace_plan'    => $plan->key,
            'grace_ends_at' => $until,
        ])->save();

        return $until;
    }

    /**
     * When the time an admin gave them ends, or null without any.
     */
    public function extraTimeUntil(): ?CarbonInterface
    {
        $ends = $this->getAttribute('grace_ends_at');
        $ends = $ends !== null ? Carbon::parse($ends) : null;

        return $ends?->isFuture() ? $ends : null;
    }

    /**
     * The plan an admin keeps on for them, or null without any time left.
     */
    public function extraTimePlan(): ?Plan
    {
        return $this->extraTimeUntil() !== null ? Plans::find((string) $this->getAttribute('grace_plan')) : null;
    }

    /**
     * What an admin can do for them now, besides refunds.
     *
     * @return list<HelpAction>
     */
    public function helpActions(): array
    {
        $paying = $this->subscribedPrice() !== null;
        $provider = $this->paysLocally() ? [HelpAction::Retry] : static::providerHelp();
        $can = [
            HelpAction::Retry->value    => $this->failedInvoice() !== null && in_array(HelpAction::Retry, $provider, true),
            HelpAction::MoreTime->value => ! $this->plan()->isFree(),
            HelpAction::Discount->value => $paying && $this->endsAt() === null && in_array(HelpAction::Discount, $provider, true),
            HelpAction::Cancel->value   => $paying && $this->endsAt() === null,
        ];

        return array_values(array_filter(HelpAction::cases(), fn (HelpAction $action): bool => $can[$action->value]));
    }

    /**
     * Does one of helpActions(), and says what was done, for the audit log.
     *
     * @param  int  $amount  The days of more time, or the percentage of a discount.
     */
    public function help(HelpAction $action, int $amount = 0): string
    {
        $plan = $this->plan()->name();

        switch ($action) {
            case HelpAction::Retry:
                $this->retryPayment();

                return "Took the failed payment of {$this->name}";
            case HelpAction::MoreTime:
                $until = $this->giveMoreTime($amount);

                return "Kept {$plan} on for {$this->name} until {$until->format('M j, Y')}";
            case HelpAction::Discount:
                $this->discountNextPayment($amount);

                return "Gave {$this->name} {$amount}% off the next payment";
            case HelpAction::Cancel:
                $this->cancelPlan(null);

                return "Cancelled {$plan} for {$this->name}";
        }
    }

    /**
     * Their name and their page in the admin.
     *
     * @return array{name: string, url: string}
     */
    public function toAdminLink(): array
    {
        $url = route('admin.users.show', $this->getKey());
        // @kit teams
        $url = route('admin.teams.index', ['team' => $this->getKey()]);
        // @end

        return [
            'name' => $this->name,
            'url'  => $url,
        ];
    }

    /**
     * What a list in the admin shows: the plan, the seats, what comes in a month and how it is going.
     *
     * @return array<string, mixed>
     */
    public function toAdminRow(): array
    {
        $monthly = $this->monthlyRevenue();

        return [
            'plan'    => $this->plan()->name(),
            'period'  => $monthly > 0 ? $this->billingPeriod() : null,
            'seats'   => [
                'taken' => $this->seatsTaken(),
                'of'    => $this->memberLimit(),
            ],
            'monthly' => $monthly > 0 ? Money::format($monthly) : null,
            'status'  => $this->adminStatus(),
        ];
    }

    /**
     * The panel on their page in the admin: the row, what they paid, their last payments and what can be done.
     *
     * @return array<string, mixed>
     */
    public function toAdminPanel(): array
    {
        $failed = $this->failedInvoice();
        $renews = $this->renewsAt();

        return [
            ...$this->toAdminRow(),
            'id'          => $this->getKey(),
            'paid'        => Money::format($this->paidSoFar()),
            'failed'      => $failed !== null ? [
                'amount'  => Money::format($failed->amount, $failed->currency),
                'at'      => ($failed->created_at ?? now())->toDateString(),
                'because' => $failed->failureLabel(),
                'next'    => $failed->next_attempt_at?->toDateString(),
            ] : null,
            'renewsAt'    => $this->endsAt() === null ? $renews?->toDateString() : null,
            'endsAt'      => $this->endsAt()?->toDateString(),
            'extraTime'   => $this->extraTimeUntil()?->toDateString(),
            'payments'    => $this->billingInvoices()
                ->limit(6)
                ->get()
                ->map(fn (BillingInvoice $invoice): array => $invoice->toAdminRow())
                ->all(),
            'can'         => array_map(fn (HelpAction $action): string => $action->value, $this->helpActions()),
            'provider'    => static::billingProvider(),
            'providerUrl' => $this->paysLocally() ? null : $this->providerUrl(),
        ];
    }

    private function savePlanChange(?string $plan, int $monthly, ?CarbonInterface $at = null): void
    {
        $last = $this->planChanges()->first();

        if (($last->to_plan ?? null) === $plan && ($last->to_monthly ?? 0) === $monthly) {
            return;
        }

        $this->planChanges()->create([
            'from_plan'    => $last?->to_plan,
            'to_plan'      => $plan,
            'from_monthly' => $last->to_monthly ?? 0,
            'to_monthly'   => $monthly,
            'created_at'   => $at ?? now(),
        ]);
    }

    /**
     * Everything they paid, less what was given back.
     */
    private function paidSoFar(): int
    {
        $paid = $this->billingInvoices()->where('status', 'paid');

        return (int) $paid->sum('amount') - (int) $paid->sum('refunded');
    }

    /**
     * How the plan is going, for the status in a list.
     *
     * @return array{key: string, label: string}
     */
    private function adminStatus(): array
    {
        $ends = $this->endsAt();
        $extra = $this->extraTimeUntil();

        [$key, $label] = match (true) {
            $this->failedInvoice() !== null   => ['due', 'Past due'],
            $ends !== null                    => ['ending', "Ends {$ends->format('M j')}"],
            $this->subscribedPrice() !== null => ['active', 'Active'],
            $this->onFreeTrial()              => ['trial', 'Trial'],
            $extra !== null                   => ['extra', "Until {$extra->format('M j')}"],
            default                           => ['free', 'Free'],
        };

        return [
            'key'   => $key,
            'label' => $label,
        ];
    }
}
