<?php

namespace App\Support\Admin;

use App\Billing\Plans;
use App\Billing\PlanChange;
use Carbon\CarbonImmutable;
use App\Billing\BillingInvoice;
use Illuminate\Database\Eloquent\Builder;

/**
 * The owner admin's revenue, added up from every plan change: monthly recurring revenue, how many pay, who stopped
 * and who moved. Yearly plans count as a twelfth each month. Discounts and tax are not in it.
 */
final class Revenue
{
    /** @var list<array{at: CarbonImmutable, monthly: int, paying: int}>|null */
    private ?array $steps = null;

    /**
     * The monthly recurring revenue on a day, in the smallest unit of the currency.
     */
    public function monthlyAt(CarbonImmutable $at): int
    {
        return $this->on($at)['monthly'];
    }

    /**
     * How many pay on a day.
     */
    public function payingAt(CarbonImmutable $at): int
    {
        return $this->on($at)['paying'];
    }

    /**
     * The share of those paying that stopped in the 30 days before a day, as a percentage with one decimal, or null
     * while nobody paid.
     */
    public function cancelledShare(CarbonImmutable $at): ?float
    {
        $from = $at->subDays(30);
        $before = $this->payingAt($from);

        if ($before === 0) {
            return null;
        }

        return round($this->stopped($from, $at) / $before * 100, 1);
    }

    /**
     * How many stopped paying between two days.
     */
    public function stopped(CarbonImmutable $from, CarbonImmutable $to): int
    {
        return $this->between($from, $to)->where('from_monthly', '>', 0)->where('to_monthly', 0)->count();
    }

    /**
     * How many moved to another plan that brings in more, or less.
     *
     * @return array{up: int, down: int}
     */
    public function moved(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $moved = fn (string $than): int => $this->between($from, $to)
            ->where('from_monthly', '>', 0)
            ->where('to_monthly', '>', 0)
            ->whereColumn('from_plan', '!=', 'to_plan')
            ->whereColumn('to_monthly', $than, 'from_monthly')
            ->count();

        return [
            'up'   => $moved('>'),
            'down' => $moved('<'),
        ];
    }

    /**
     * Each plan in config/billing.php with how many are on it and what it brings in a month. Everyone who does not
     * pay is on the free one.
     *
     * @param  int  $payers  Everyone who could pay: every team, or every person without teams.
     * @return list<array{key: string, name: string, count: int, monthly: int, free: bool}>
     */
    public function byPlan(int $payers): array
    {
        $running = self::latest()
            ->where('to_monthly', '>', 0)
            ->toBase()
            ->selectRaw('to_plan, count(*) as payers, sum(to_monthly) as monthly')
            ->groupBy('to_plan')
            ->get()
            ->keyBy('to_plan');
        $free = Plans::free()->key;
        $rows = [];

        foreach (Plans::all() as $plan) {
            $rows[] = [
                'key'     => $plan->key,
                'name'    => $plan->name(),
                'count'   => $plan->key === $free ?
                    max(0, $payers - (int) $running->sum('payers')) :
                    (int) ($running[$plan->key]->payers ?? 0),
                'monthly' => (int) ($running[$plan->key]->monthly ?? 0),
                'free'    => $plan->key === $free,
            ];
        }

        return $rows;
    }

    /**
     * The newest plan change of each payer who is still here.
     *
     * @return Builder<PlanChange>
     */
    public static function latest(): Builder
    {
        $payer = self::payerColumn();

        return PlanChange::query()
            ->whereNotNull($payer)
            ->whereNotExists(fn ($query) => $query
                ->from('plan_changes', 'newer')
                ->whereColumn("newer.{$payer}", "plan_changes.{$payer}")
                ->whereColumn('newer.id', '>', 'plan_changes.id'));
    }

    /**
     * The plan payments that failed and are still waiting: each payer's newest one, when it did not go through.
     *
     * @return Builder<BillingInvoice>
     */
    public static function failed(): Builder
    {
        $payer = self::payerColumn();

        return BillingInvoice::query()
            ->where('one_off', false)
            ->where('status', 'failed')
            ->whereNotExists(fn ($query) => $query
                ->from('billing_invoices', 'newer')
                ->where('newer.one_off', false)
                ->whereColumn("newer.{$payer}", "billing_invoices.{$payer}")
                ->whereColumn('newer.created_at', '>', 'billing_invoices.created_at'));
    }

    /**
     * The column that says who paid.
     */
    public static function payerColumn(): string
    {
        $column = 'user_id';
        // @kit teams
        $column = 'team_id';
        // @end

        return $column;
    }

    /**
     * @return Builder<PlanChange>
     */
    private function between(CarbonImmutable $from, CarbonImmutable $to): Builder
    {
        return PlanChange::query()->where('created_at', '>', $from)->where('created_at', '<=', $to);
    }

    /**
     * Where the revenue and the number paying stood after the last change up to a day.
     *
     * @return array{at: CarbonImmutable|null, monthly: int, paying: int}
     */
    private function on(CarbonImmutable $at): array
    {
        $found = [
            'at'      => null,
            'monthly' => 0,
            'paying'  => 0,
        ];

        foreach ($this->steps() as $step) {
            if ($step['at']->greaterThan($at)) {
                break;
            }

            $found = $step;
        }

        return $found;
    }

    /**
     * The running totals after each day with changes, read once for the whole page.
     *
     * @return list<array{at: CarbonImmutable, monthly: int, paying: int}>
     */
    private function steps(): array
    {
        if ($this->steps !== null) {
            return $this->steps;
        }

        $monthly = 0;
        $paying = 0;
        $days = [];

        $changes = PlanChange::query()
            ->toBase()
            ->select(['from_monthly', 'to_monthly', 'created_at'])
            ->orderBy('created_at')
            ->orderBy('id')
            ->cursor();

        foreach ($changes as $change) {
            $monthly += $change->to_monthly - $change->from_monthly;
            $paying += ($change->to_monthly > 0 ? 1 : 0) - ($change->from_monthly > 0 ? 1 : 0);
            $at = CarbonImmutable::parse($change->created_at);
            $days[$at->toDateString()] = [
                'at'      => $at,
                'monthly' => $monthly,
                'paying'  => $paying,
            ];
        }

        return $this->steps = array_values($days);
    }
}
