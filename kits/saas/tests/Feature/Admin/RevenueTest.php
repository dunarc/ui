<?php

use App\Models\User;
use App\Billing\Plans;
use App\Billing\PlanChange;
use Carbon\CarbonImmutable;
use App\Support\Admin\Revenue;

beforeEach(function () {
    config(['billing.free_plan' => 'starter']);
    $this->travelTo(CarbonImmutable::parse('2026-12-16 10:00'));
});

/**
 * Someone whose payer started on a plan some months ago.
 */
function payingSince(int $months, string $plan = 'pro', string $period = 'monthly', int $seats = 4): User
{
    $user = User::factory()->create();

    test()->travel(-$months)->months();
    payerOf($user)->startDemoSubscription(Plans::find($plan), $period, $seats, now()->addYears(2));
    test()->travel($months)->months();

    return $user;
}

test('each change of plan is recorded once, with what it brings in a month', function () {
    $payer = payerOf(User::factory()->create());
    $yearly = (int) round(Plans::find('pro')->total('yearly', 10) / 12);

    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 10);
    $payer->recordPlanChange();
    $payer->recordPlanChange();

    expect($payer->planChanges()->sole())
        ->from_plan->toBeNull()
        ->to_plan->toBe('pro')
        ->from_monthly->toBe(0)
        ->to_monthly->toBe($yearly);

    $payer->changePlan(Plans::find('business'), 'monthly', 10);

    expect($payer->planChanges()->first())
        ->from_plan->toBe('pro')
        ->to_plan->toBe('business')
        ->from_monthly->toBe($yearly)
        ->to_monthly->toBe(Plans::find('business')->total('monthly', 10));
});

test('the revenue of a day is what the plans of that day bring in', function () {
    payingSince(5);
    payingSince(2, 'business');
    $revenue = new Revenue;
    $pro = Plans::find('pro')->total('monthly', 4);
    $business = Plans::find('business')->total('monthly', 4);

    expect($revenue->monthlyAt(CarbonImmutable::now()->subMonths(6)))->toBe(0)
        ->and($revenue->monthlyAt(CarbonImmutable::now()->subMonths(3)))->toBe($pro)
        ->and($revenue->payingAt(CarbonImmutable::now()->subMonths(3)))->toBe(1)
        ->and($revenue->monthlyAt(CarbonImmutable::now()))->toBe($pro + $business)
        ->and($revenue->payingAt(CarbonImmutable::now()))->toBe(2);
});

test('who stopped and who moved count in the month it happened', function () {
    payingSince(6);
    $leaves = payerOf(payingSince(6));
    $moves = payerOf(payingSince(6));

    $leaves->subscription()->delete();
    $leaves->recordPlanChange();
    $moves->changePlan(Plans::find('business'), 'monthly', 4);

    $revenue = new Revenue;
    $now = CarbonImmutable::now();

    expect($revenue->stopped($now->subDay(), $now))->toBe(1)
        ->and($revenue->cancelledShare($now))->toBe(33.3)
        ->and($revenue->moved($now->subDay(), $now))->toBe([
            'up'   => 1,
            'down' => 0,
        ]);
});

test('a deleted payer stops counting, and the past stays', function () {
    $payer = payerOf(payingSince(3));
    $before = PlanChange::query()->count();

    $payer->delete();

    $revenue = new Revenue;

    expect(PlanChange::query()->count())->toBe($before + 1)
        ->and($revenue->payingAt(CarbonImmutable::now()))->toBe(0)
        ->and($revenue->payingAt(CarbonImmutable::now()->subMonth()))->toBe(1)
        ->and(Revenue::latest()->count())->toBe(0);
});

test('the daily command records what no webhook told', function () {
    $payer = payerOf(payingSince(3));
    $payer->subscription()->delete();

    expect((new Revenue)->payingAt(CarbonImmutable::now()))->toBe(1);

    $this->artisan('app:billing:record')->assertSuccessful();

    expect((new Revenue)->payingAt(CarbonImmutable::now()))->toBe(0);
});

test('the overview shows the figures, the plans and the payments that failed', function () {
    signedInAdmin();
    $payer = payerOf(payingSince(3));
    $payer->recordInvoice([
        'provider_id'     => 'in_failed',
        'description'     => 'Pro monthly, 4 seats',
        'amount'          => 11600,
        'status'          => 'failed',
        'attempts'        => 1,
        'next_attempt_at' => now()->addDays(3),
        'failure'         => 'expired',
    ]);

    $this->get(route('admin.home'))
        ->assertInertia(fn ($page) => $page
            ->component('admin/Overview')
            ->where('month', 'December')
            ->has('figures', 4)
            ->has('figures.0.bars', 12)
            ->where('figures.1.value', '1')
            ->has('revenue.months', 12)
            ->where('revenue.months.11.value', Plans::find('pro')->total('monthly', 4))
            ->has('plans.rows', count(Plans::all()))
            ->where('failed.total', 1)
            ->has('failed.rows', 1));
});

test('the last 12 months go into a CSV file', function () {
    signedInAdmin();
    payingSince(3);

    $lines = explode("\n", trim($this->get(route('admin.export'))->assertOk()->streamedContent()));

    expect($lines)->toHaveCount(13)
        ->and($lines[0])->toContain('Month', 'Monthly recurring revenue')
        ->and($lines[12])->toStartWith('2026-12');
});
