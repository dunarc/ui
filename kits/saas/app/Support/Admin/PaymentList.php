<?php

namespace App\Support\Admin;

use Closure;
use App\Models\Team;
use App\Models\User;
use App\Billing\Money;
use Carbon\CarbonImmutable;
use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use App\Billing\BillingInvoice;
use Illuminate\Support\Collection;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * The owner admin's list of payments: the tab, the days and the search, read from the address so a link or a reload
 * keeps them. The CSV export uses the same list.
 */
final class PaymentList
{
    /** The tabs above the list. */
    public const TABS = ['all', 'failed', 'refunds', 'one-off'];

    /** When it was paid, or for one that was not, when it was made. */
    private const DATE = 'coalesce(paid_at, created_at)';

    public function __construct(private Request $request) {}

    /**
     * Newest first, with the tab, days and search applied.
     *
     * @return Builder<BillingInvoice>
     */
    public function query(): Builder
    {
        $tab = $this->tab();
        $days = $this->days();
        $search = $this->request->string('search')->trim()->value();

        return BillingInvoice::query()
            ->with(self::payerRelation())
            ->when($tab === 'failed', fn (Builder $query) => $query->where('status', 'failed'))
            ->when($tab === 'refunds', fn (Builder $query) => $query->where('refunded', '>', 0))
            ->when($tab === 'one-off', fn (Builder $query) => $query->where('one_off', true))
            ->when($days, fn (Builder $query, array $days) => $query->whereRaw(self::DATE.' between ? and ?', [
                CarbonImmutable::parse($days['start'])->startOfDay()->toDateTimeString(),
                CarbonImmutable::parse($days['end'])->endOfDay()->toDateTimeString(),
            ]))
            ->when($search !== '', fn (Builder $query) => $query->where(self::matching($search)))
            ->orderByRaw(self::DATE.' desc')
            ->orderByDesc('id');
    }

    /**
     * The newest payments for ⌘K, by invoice number or who paid. Each opens the list on its own day, with only it.
     *
     * @return Collection<int, array{value: string, label: string, description: string, group: string, href: string}>
     */
    public static function find(string $search): Collection
    {
        return BillingInvoice::query()
            ->with(self::payerRelation())
            ->where(self::matching($search))
            ->orderByRaw(self::DATE.' desc')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->toBase()
            ->map(function (BillingInvoice $invoice): array {
                $row = self::row($invoice);

                return [
                    'value'       => 'payment-'.$invoice->getKey(),
                    'label'       => implode(' · ', array_filter([$invoice->number, $row['payer']['name'] ?? null])),
                    'description' => "{$row['description']}, {$row['amount']}",
                    'group'       => 'Payments',
                    'href'        => route('admin.payments.index', [
                        'search' => $invoice->number,
                        'start'  => $row['date'],
                        'end'    => $row['date'],
                    ]),
                ];
            });
    }

    /**
     * One page of the list, in the shape the page's table takes.
     *
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function page(): LengthAwarePaginator
    {
        return $this->query()
            ->paginate(max(1, min($this->request->integer('per_page', 10), 50)))
            ->withQueryString()
            ->through(fn (BillingInvoice $invoice): array => self::row($invoice));
    }

    /**
     * The open tab.
     */
    public function tab(): string
    {
        $tab = $this->request->string('show')->value();

        return in_array($tab, self::TABS, true) ? $tab : 'all';
    }

    /**
     * The days picked. Until any are, it is this month so far, and every day for the payments that failed.
     *
     * @return array{start: string, end: string}|null
     */
    public function days(): ?array
    {
        $day = fn (string $name): ?string => $this->request->date($name, 'Y-m-d')?->toDateString();

        if ($this->request->filled(['start', 'end'])) {
            $start = rescue(fn () => $day('start'), report: false);
            $end = rescue(fn () => $day('end'), report: false);

            if ($start !== null && $end !== null) {
                return [
                    'start' => $start,
                    'end'   => $end,
                ];
            }
        }

        return $this->tab() === 'failed' ? null : [
            'start' => now()->startOfMonth()->toDateString(),
            'end'   => now()->toDateString(),
        ];
    }

    /**
     * The figures over the list, whatever its tab and days.
     *
     * @return list<array{label: string, value: string, hint: string, danger: bool}>
     */
    public static function figures(): array
    {
        $month = [now()->startOfMonth(), now()];
        $paid = BillingInvoice::query()->where('status', 'paid')->whereBetween('paid_at', $month);
        $refunds = BillingInvoice::query()->whereBetween('refunded_at', $month);
        $due = self::dueSoon();
        $payers = ['person', 'people'];
        // @kit teams
        $payers = ['team', 'teams'];
        // @end
        $count = fn (int $number, string $one, string $many): string => number_format($number).' '.($number === 1 ? $one : $many);

        return [
            [
                'label'  => 'Collected in '.now()->format('F'),
                'value'  => Money::format((int) $paid->sum('amount')),
                'hint'   => $count($paid->count(), 'payment', 'payments'),
                'danger' => false,
            ],
            [
                'label'  => 'Due in the next 7 days',
                'value'  => Money::format($due['amount']),
                'hint'   => $count($due['count'], 'renewal', 'renewals'),
                'danger' => false,
            ],
            [
                'label'  => 'Failed, still waiting',
                'value'  => Money::format((int) Revenue::failed()->sum('amount')),
                'hint'   => $count($failed = Revenue::failed()->count(), ...$payers),
                'danger' => $failed > 0,
            ],
            [
                'label'  => 'Refunded in '.now()->format('F'),
                'value'  => Money::format((int) $refunds->sum('refunded')),
                'hint'   => $count($refunds->count(), 'payment', 'payments'),
                'danger' => false,
            ],
        ];
    }

    /**
     * How the payment provider's webhook is doing: when it last sent something, and what could not be handled.
     *
     * @return array{lastAt: string|null, failed: int}
     */
    public static function webhooks(): array
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        $events = WebhookEvent::query()->where('source', strtolower($payer::billingProvider()));

        return [
            'lastAt' => $events->clone()->latest()->first()?->created_at->toIso8601String(),
            'failed' => $events->clone()->whereNotNull('failed_at')->count(),
        ];
    }

    /**
     * One payment as a row of the list.
     *
     * @return array<string, mixed>
     */
    public static function row(BillingInvoice $invoice): array
    {
        // @kit !teams
        $payer = $invoice->user;
        // @else
        $payer = $invoice->team;
        // @end

        $url = $payer !== null ? $payer::paymentUrl($invoice) : null;
        $canRefund = $payer !== null && ($payer->paysLocally() || ($payer::canRefund() && $url !== null));

        return [
            ...$invoice->toAdminRow(),
            'payer'      => $payer?->toAdminLink(),
            'currency'   => $invoice->currency,
            // What can still be given back from here, in the smallest unit of the currency.
            'refundable' => $canRefund ? $invoice->refundable() : 0,
            'url'        => $url,
        ];
    }

    /**
     * The invoice's relation to whoever pays.
     */
    public static function payerRelation(): string
    {
        $relation = 'user';
        // @kit teams
        $relation = 'team';
        // @end

        return $relation;
    }

    /**
     * Payments with that text in the invoice number, or in the name of who paid.
     *
     * @return Closure(Builder<BillingInvoice>): Builder<BillingInvoice>
     */
    private static function matching(string $search): Closure
    {
        return fn (Builder $query): Builder => $query
            ->whereLike('number', "%{$search}%")
            ->orWhereHas(self::payerRelation(), fn (Builder $payer) => $payer->whereLike('name', "%{$search}%"));
    }

    /**
     * The plans that renew in the next 7 days, and what they bring in then.
     *
     * @return array{amount: int, count: int}
     */
    private static function dueSoon(): array
    {
        $payers = User::query();
        // @kit teams
        $payers = Team::query();
        // @end

        $due = $payers
            ->whereHas('subscriptions', fn ($query) => $query
                ->whereNull('ends_at')
                ->whereBetween('renews_at', [now(), now()->addDays(7)]))
            ->lazyById(200)
            ->map(fn ($payer): int => $payer->nextPayment());

        return [
            'amount' => (int) $due->sum(),
            'count'  => $due->count(),
        ];
    }
}
