<?php

namespace App\Billing;

use App\Models\User;
use App\Models\Project;

/**
 * What the billing pages and Settings › Billing show. Whoever pays is the team that is open, or the person
 * without teams.
 */
final class BillingData
{
    /**
     * The plans page: the cards, the seats and the comparison table.
     *
     * @return array<string, mixed>
     */
    public static function plans(User $user): array
    {
        $payer = $user;
        $members = 1;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $members = $payer->members()->count();
        // @end

        $plans = Plans::all();
        $free = Plans::free();
        $period = $payer->billingPeriod();

        return [
            'payer'    => $payer->name,
            'plans'    => array_map(fn (Plan $plan): array => [
                ...$plan->toCard(),
                // A free plan with fewer places than the team has people can't be picked.
                'unavailable' => $plan->key === $free->key && $members > ($plan->limit('members') ?? $members) ?
                    'Remove '.($members - (int) $plan->limit('members')).' members first' :
                    null,
            ], $plans),
            'current'  => [
                'plan'   => $payer->plan()->key,
                'period' => $period !== null ? self::period($period) : null,
            ],
            'free'     => $free->key,
            'seats'    => [
                'bought'  => $payer->subscribedSeats(),
                'taken'   => $payer->seatsTaken(),
                'members' => $members,
                // With 'auto', the seats follow the members, so there is nothing to pick.
                'auto'    => config('billing.seats') === 'auto',
            ],
            'renewsAt' => $payer->renewsAt()?->toDateString(),
            'endsAt'   => $payer->endsAt()?->toDateString(),
            'card'     => $payer->card(),
            'local'    => $payer->paysLocally(),
            'leaving'  => self::leaving($user),
            'compare'  => config('billing.compare', []),
            'currency' => config()->string('billing.currency'),
            'provider' => $payer::billingProvider(),
            'tax'      => config()->boolean('billing.tax'),
        ];
    }

    /**
     * Checkout, for a plan picked on the plans page.
     *
     * @return array<string, mixed>
     */
    public static function checkout(User $user, Plan $plan, string $period, int $seats): array
    {
        $payer = $user;
        $members = 1;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $members = $payer->members()->count();
        // @end

        return [
            'payer'    => $payer->name,
            'plan'     => [
                ...$plan->toCard(),
                'key' => $plan->key,
            ],
            'period'   => self::period($period),
            'seats'    => max($seats, $payer->seatsTaken()),
            'taken'    => $payer->seatsTaken(),
            'members'  => $members,
            'details'  => $payer->billingDetails($payer->name, $user->email)->toPage(),
            'currency' => config()->string('billing.currency'),
            'provider' => $payer::billingProvider(),
            'local'    => $payer->paysLocally(),
        ];
    }

    /**
     * The payment-done page, once the plan is running. Null while the provider has not confirmed it yet.
     *
     * @return array<string, mixed>|null
     */
    public static function done(User $user): ?array
    {
        $payer = $user;
        $members = 1;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $members = $payer->members()->count();
        // @end

        $plan = $payer->plan();

        if ($payer->subscribedPrice() === null) {
            return null;
        }

        $invoice = $payer->billingInvoices()->where('one_off', false)->first();

        return [
            'payer'    => $payer->name,
            'plan'     => $plan->toPage(),
            'seats'    => $payer->seats(),
            'members'  => $members,
            'email'    => $payer->billingDetails($payer->name, $user->email)->email,
            'paid'     => $invoice?->amount,
            'currency' => $invoice->currency ?? config()->string('billing.currency'),
            'invoice'  => $invoice !== null ? [
                'id'     => $invoice->getKey(),
                'number' => $invoice->number,
            ] : null,
            'card'     => $payer->card(),
            'renewsAt' => $payer->renewsAt()?->toDateString(),
        ];
    }

    /**
     * Settings › Billing.
     *
     * @return array<string, mixed>
     */
    public static function settings(User $user): array
    {
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        $plan = $payer->plan();
        $period = $payer->billingPeriod();
        $seats = $payer->seats();
        $renews = $payer->renewsAt();

        return [
            'plan'     => [
                ...$plan->toPage(),
                'free'    => $plan->isFree(),
                'perSeat' => $plan->perSeat(),
                'period'  => $period !== null ? self::period($period) : null,
                'price'   => $period !== null ? $plan->price($period) : null,
            ],
            'seats'    => $seats !== null ? [
                'taken'  => $payer->seatsTaken(),
                'bought' => $seats,
            ] : null,
            'next'     => $renews !== null && $period !== null && $payer->endsAt() === null ? [
                'amount' => $plan->total($period, $seats ?? 1),
                'date'   => $renews->toDateString(),
            ] : null,
            'endsAt'   => $payer->endsAt()?->toDateString(),
            'storage'  => [
                'used'  => $payer->storageUsed(),
                'limit' => $payer->storageLimit(),
            ],
            'card'        => $payer->card(),
            'chargesCard' => $payer::chargesCardOnFile(),
            'details'     => $payer->billingDetails($payer->name, $user->email)->toPage(),
            'addOns'      => array_map(fn (AddOn $addOn): array => $addOn->toPage(), AddOn::all()),
            'invoices'    => $payer->billingInvoices()
                ->limit(24)
                ->get()
                ->map(fn (BillingInvoice $invoice): array => $invoice->toRow())
                ->all(),
            'failed'   => self::failed($user),
            'leaving'  => self::leaving($user),
            'currency' => config()->string('billing.currency'),
            'provider' => $payer::billingProvider(),
            'local'    => $payer->paysLocally(),
        ];
    }

    /**
     * The payment that failed, for the banner over the app and the top of Settings › Billing. Null when every
     * payment went through, and for people who don't manage billing.
     *
     * @return array<string, mixed>|null
     */
    public static function failed(User $user): ?array
    {
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeam;

        if ($payer === null) {
            return null;
        }
        // @end

        $invoice = $payer->failedInvoice();

        if ($invoice === null || ! $user->can('manage-billing')) {
            return null;
        }

        return [
            'plan'            => $payer->plan()->name(),
            'description'     => $invoice->description,
            'amount'          => $invoice->amount,
            'currency'        => $invoice->currency,
            'attempts'        => $invoice->attempts,
            'nextAttemptAt'   => $invoice->next_attempt_at?->toDateString(),
            'failedAt'        => ($invoice->updated_at ?? now())->toDateString(),
            'card'            => $payer->card(),
            'canPayElsewhere' => $invoice->pay_url !== null,
        ];
    }

    /**
     * What moving to the free plan keeps and what it takes away, for the cancel window.
     *
     * @return array{free: string, keeps: string, loses: list<string>}
     */
    public static function leaving(User $user): array
    {
        $payer = $user;
        $column = 'owner_id';
        $members = 1;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $column = 'team_id';
        $members = $payer->members()->count();
        // @end

        $plan = $payer->plan();
        $free = Plans::free();
        $projects = Project::query()->where($column, $payer->getKey())->count();
        $loses = [];

        foreach (['milestones' => 'Milestones turn read-only', 'import' => 'Importing from a CSV file stops'] as $feature => $loss) {
            if ($plan->allows($feature) && ! $free->allows($feature)) {
                $loses[] = $loss;
            }
        }

        $room = $free->limit('members');

        if ($room !== null && $members > $room) {
            $loses[] = "{$free->name()} has room for {$room} members: no one new can join while you have {$members}";
        }

        $room = $free->limit('projects');

        if ($room !== null && $projects > $room) {
            $loses[] = "{$free->name()} has room for {$room} projects: no new ones while you have {$projects}";
        }

        return [
            'free'  => $free->name(),
            'keeps' => $projects === 1 ?
                'The project, its files and comments stay' :
                "All {$projects} projects, files and comments stay",
            'loses' => $loses,
        ];
    }

    /**
     * 'monthly' and 'yearly' in config, 'month' and 'year' on the pages.
     */
    public static function period(string $period): string
    {
        return $period === 'yearly' ? 'year' : 'month';
    }

    /**
     * The other way round, from a page's 'month' or 'year'.
     */
    public static function configPeriod(string $period): string
    {
        return $period === 'year' ? 'yearly' : 'monthly';
    }
}
