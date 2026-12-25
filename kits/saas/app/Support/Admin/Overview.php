<?php

namespace App\Support\Admin;

use App\Models\Team;
use App\Models\User;
use App\Billing\Money;
use Carbon\CarbonImmutable;
use App\Billing\BillingInvoice;
use Illuminate\Support\Facades\DB;

/**
 * The owner admin's first page: how the app is doing this month, from the app's own records.
 */
final class Overview
{
    private CarbonImmutable $now;
    // @kit billing

    private Revenue $revenue;
    // @end

    public function __construct()
    {
        $this->now = CarbonImmutable::now();
        // @kit billing
        $this->revenue = new Revenue;
        // @end
    }

    /**
     * @return array<string, mixed>
     */
    public function toPage(): array
    {
        $page = [
            'month'   => $this->now->format('F'),
            'figures' => $this->figures(),
            'signUps' => $this->signUps(),
        ];
        // @kit billing
        $page['revenue'] = $this->revenue();
        $page['plans'] = $this->plans();
        $page['failed'] = $this->failed();
        // @end

        return $page;
    }

    /**
     * The last 12 months as rows for the CSV: revenue, who paid and who signed up.
     *
     * @return list<array<string, int|string>>
     */
    public function months(): array
    {
        $signedUp = $this->signedUp();
        $rows = [];

        foreach ($this->lastMonths() as $index => $start) {
            $row = [
                'Month'     => $start->format('Y-m'),
                'New users' => $signedUp[$index],
            ];
            // @kit billing
            $end = $this->endOf($start);
            $moved = $this->revenue->moved($start, $end);
            $row['Monthly recurring revenue'] = Money::format($this->revenue->monthlyAt($end));
            $row['Paying'] = $this->revenue->payingAt($end);
            $row['Cancelled'] = $this->revenue->stopped($start, $end);
            $row['Moved up a plan'] = $moved['up'];
            $row['Moved down'] = $moved['down'];
            // @end
            $rows[] = $row;
        }

        return $rows;
    }

    /**
     * The four figures at the top, each with its last 12 months as small bars.
     *
     * @return list<array<string, mixed>>
     */
    private function figures(): array
    {
        $signedUp = $this->signedUp();
        $users = User::query()->count();
        $figures = [
            [
                'label' => 'Users',
                'value' => number_format($users),
                'trend' => null,
                'hint'  => 'everyone with an account',
                'bars'  => $this->totals($users, $signedUp),
            ],
        ];
        // @kit billing
        $figures = $this->money();
        // @end

        $figures[] = [
            'label' => 'New users',
            'value' => number_format($signedUp[11]),
            'trend' => self::percent($signedUp[11], $this->signedUpByNowLastMonth()),
            'hint'  => "in {$this->now->format('F')}, so far",
            'bars'  => $signedUp,
        ];
        // @kit billing

        $share = $this->revenue->cancelledShare($this->now);
        $before = $this->revenue->cancelledShare($this->now->subDays(30));
        $change = $share !== null && $before !== null ? round($share - $before, 1) : null;
        $payers = 'people';
        // @kit teams
        $payers = 'teams';
        // @end

        $figures[] = [
            'label' => ucfirst($payers).' that cancelled',
            'value' => $share !== null ? self::plain($share).'%' : '—',
            'trend' => (float) $change !== 0.0 ? self::trend($change, self::plain(abs($change)), good: $change <= 0) : null,
            'hint'  => "of paying {$payers}, last 30 days",
            'bars'  => array_map(fn (CarbonImmutable $start): float => $this->revenue->cancelledShare($this->endOf($start)) ?? 0, $this->lastMonths()),
        ];
        // @end

        return $figures;
    }
    // @kit billing

    /**
     * Monthly recurring revenue, and who pays, against the end of last month.
     *
     * @return list<array<string, mixed>>
     */
    private function money(): array
    {
        $months = $this->lastMonths();
        $last = $months[11]->subSecond();
        $revenue = $this->revenue->monthlyAt($this->now);
        $before = $this->revenue->monthlyAt($last);
        $paying = $this->revenue->payingAt($this->now);
        $more = $paying - $this->revenue->payingAt($last);
        $payers = 'people';
        $all = User::query()->count();
        // @kit teams
        $payers = 'teams';
        $all = Team::query()->count();
        // @end

        return [
            [
                'label' => 'Monthly recurring revenue',
                'value' => Money::format($revenue),
                'trend' => self::percent($revenue, $before),
                'hint'  => 'from '.Money::format($before)." in {$last->format('F')}",
                'bars'  => array_map(fn (CarbonImmutable $start): int => $this->revenue->monthlyAt($this->endOf($start)), $months),
            ],
            [
                'label' => "Paying {$payers}",
                'value' => number_format($paying),
                'trend' => $more !== 0 ? self::trend($more, (string) abs($more)) : null,
                'hint'  => number_format($all)." {$payers} in all",
                'bars'  => array_map(fn (CarbonImmutable $start): int => $this->revenue->payingAt($this->endOf($start)), $months),
            ],
        ];
    }

    /**
     * The revenue chart, by month for a year and by week for 90 days, and the figures under it.
     *
     * @return array<string, mixed>
     */
    private function revenue(): array
    {
        $months = array_map(fn (CarbonImmutable $start): array => [
            'label' => $start->format('M'),
            'full'  => $start->format('F Y').($start->isSameMonth($this->now) ? ', so far' : ''),
            'value' => $this->revenue->monthlyAt($this->endOf($start)),
        ], $this->lastMonths());

        $weeks = array_map(function (int $ago): array {
            $day = $this->now->subWeeks($ago);

            return [
                'label' => $day->format('M j'),
                'full'  => $day->format('M j, Y'),
                'value' => $this->revenue->monthlyAt($day),
            ];
        }, range(12, 0));

        $now = $this->revenue->monthlyAt($this->now);
        $paying = $this->revenue->payingAt($this->now);
        // Growth counts from the first of these months that brought anything in.
        $first = collect($months)->first(fn (array $month): bool => $month['value'] > 0);

        return [
            'months'   => $months,
            'weeks'    => $weeks,
            'currency' => config()->string('billing.currency'),
            'runRate'  => Money::format($now * 12),
            'average'  => $paying > 0 ? Money::format((int) round($now / $paying)) : '—',
            'growth'   => $first !== null && $first !== $months[11] ? [
                'since'   => explode(' ', $first['full'])[0],
                'percent' => (int) round(($now - $first['value']) / $first['value'] * 100),
            ] : null,
        ];
    }

    /**
     * How many are on each plan, and who moved this month.
     *
     * @return array<string, mixed>
     */
    private function plans(): array
    {
        $payers = User::query()->count();
        // @kit teams
        $payers = Team::query()->count();
        // @end

        $start = $this->now->startOfMonth();

        return [
            'payers'    => $payers,
            'paying'    => $this->revenue->payingAt($this->now),
            'rows'      => array_map(fn (array $plan): array => [
                ...$plan,
                'monthly' => $plan['monthly'] > 0 ? Money::format($plan['monthly']) : null,
            ], $this->revenue->byPlan($payers)),
            'moved'     => $this->revenue->moved($start, $this->now),
            'cancelled' => $this->revenue->stopped($start, $this->now),
        ];
    }

    /**
     * The plan payments that failed and are still waiting.
     *
     * @return array{total: int, rows: list<array<string, mixed>>}
     */
    private function failed(): array
    {
        $rows = Revenue::failed()
            ->with(PaymentList::payerRelation())
            ->latest()
            ->limit(4)
            ->get()
            ->map(fn (BillingInvoice $invoice): array => [
                ...PaymentList::row($invoice),
                'tries' => $invoice->attempts,
                'next'  => $invoice->next_attempt_at?->toDateString(),
            ])
            ->all();

        return [
            'total' => Revenue::failed()->count(),
            'rows'  => array_values($rows),
        ];
    }
    // @end

    /**
     * The newest accounts.
     *
     * @return list<array<string, mixed>>
     */
    private function signUps(): array
    {
        $with = ['admin', 'suspension'];
        // @kit teams
        $with[] = 'teams';
        // @end

        $users = User::query()->with($with)->latest()->latest('id')->limit(4)->get();
        $ways = UserList::ways($users);

        return array_values($users->map(fn (User $user): array => UserList::row($user, $ways[$user->getKey()] ?? []))->all());
    }

    /**
     * How many people signed up in each of the last 12 months, oldest first.
     *
     * @return list<int>
     */
    private function signedUp(): array
    {
        $months = $this->lastMonths();
        $query = DB::query();

        foreach ($months as $index => $start) {
            $query->selectSub(
                User::query()->selectRaw('count(*)')->whereBetween('created_at', [$start, $this->endOf($start)]),
                "month_{$index}",
            );
        }

        $counted = (array) $query->first();

        return array_map(fn (int $index): int => (int) ($counted["month_{$index}"] ?? 0), array_keys($months));
    }

    /**
     * How many had signed up by this day last month, so half a month is not measured against a whole one.
     */
    private function signedUpByNowLastMonth(): int
    {
        $then = $this->now->subMonthNoOverflow();

        return User::query()->whereBetween('created_at', [$then->startOfMonth(), $then])->count();
    }

    /**
     * How many users there were at the end of each month, counting back from today's number.
     *
     * @param  list<int>  $signedUp
     * @return list<int>
     */
    private function totals(int $users, array $signedUp): array
    {
        $totals = [];

        foreach (array_reverse($signedUp) as $new) {
            array_unshift($totals, $users);
            $users -= $new;
        }

        return $totals;
    }

    /**
     * The first day of each of the last 12 months, ending with this one.
     *
     * @return non-empty-list<CarbonImmutable>
     */
    private function lastMonths(): array
    {
        $current = $this->now->startOfMonth();

        return array_map(fn (int $ago): CarbonImmutable => $current->subMonths($ago), range(11, 0));
    }

    /**
     * The end of a month, or now for the month that is running.
     */
    private function endOf(CarbonImmutable $start): CarbonImmutable
    {
        return $start->endOfMonth()->min($this->now);
    }

    /**
     * "6.2%" up or down, or null when there was nothing before to measure against.
     *
     * @return array{direction: string, label: string, good: bool}|null
     */
    private static function percent(int $now, int $before): ?array
    {
        if ($before === 0 || $now === $before) {
            return null;
        }

        $change = ($now - $before) / $before * 100;

        return self::trend($change, self::plain(abs(round($change, 1))).'%');
    }

    /**
     * @return array{direction: string, label: string, good: bool}
     */
    private static function trend(float $change, string $label, ?bool $good = null): array
    {
        return [
            'direction' => match (true) {
                $change > 0 => 'up',
                $change < 0 => 'down',
                default     => 'flat',
            },
            'label' => $label,
            'good'  => $good ?? $change >= 0,
        ];
    }

    /**
     * 18.0 is "18", and 6.2 stays.
     */
    private static function plain(float $number): string
    {
        return (string) round($number, 1);
    }
}
