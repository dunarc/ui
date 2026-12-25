<?php

use App\Models\User;
use App\Billing\Plans;
use App\Billing\BillingInvoice;

beforeEach(function () {
    config([
        'billing.free_plan' => 'starter',
        // No keys: the local stand-in, so no test ever reaches Stripe.
        'cashier.secret' => null,
    ]);
});

function details(array $fields = []): array
{
    return [
        'name'    => 'Mensah & Co',
        'email'   => 'kofi@mensah.co',
        'country' => 'NG',
        'address' => '14 Admiralty Way, Lekki Phase 1',
        'city'    => 'Lagos',
        'tax_id'  => '',
        ...$fields,
    ];
}

test('the plans page shows the cards, the current plan and the seats', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('billing.plans'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('billing/Plans')
            ->has('plans', 3)
            ->where('plans.1.id', 'pro')
            ->where('plans.1.price', [
                'month' => 2900,
                'year'  => 28800,
            ])
            ->where('current', [
                'plan'   => 'starter',
                'period' => null,
            ])
            ->where('seats.bought', null)
            ->where('local', true)
            ->has('compare', 4)
            ->where('leaving.free', 'Starter'));
});

// @kit !teams
// + test('plans are flat for one person, with no seats or members', function () {
// +     $user = User::factory()->create();
// +
// +     $this->actingAs($user)
// +         ->get(route('billing.plans'))
// +         ->assertInertia(fn ($page) => $page
// +             ->where('plans', fn ($plans) => $plans->pluck('perSeat')->unique()->all() === [false])
// +             ->where('plans.0.features.0', '5 projects'));
// +
// +     payerOf($user)->startDemoSubscription(Plans::find('pro'), 'monthly', 5);
// +
// +     expect(payerOf($user)->refresh()->seats())->toBeNull()
// +         ->and(Plans::find('pro')->total('monthly', 5))->toBe(2900)
// +         ->and(json_encode(config('billing.plans')))->not->toMatch('/seat|member|team/i');
// + });
// +
// @end
test('checkout opens with the plan picked, and sends people who pay back to the plans', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('billing.checkout', [
            'plan'   => 'pro',
            'period' => 'year',
            'seats'  => 5,
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('billing/Checkout')
            ->where('plan.key', 'pro')
            ->where('period', 'year')
            ->where('details.email', $user->email));

    payerOf($user)->startDemoSubscription(Plans::find('pro'), 'yearly', 1);

    $this->actingAs($user)
        ->get(route('billing.checkout', [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ]))
        ->assertRedirect(route('billing.plans'));
});

test('checkout only takes a paid plan', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('billing.checkout', [
            'plan'   => 'starter',
            'period' => 'year',
            'seats'  => 1,
        ]))
        ->assertSessionHasErrors('plan');
});

test('the summary comes from the preview, and an unknown code says so', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->getJson(route('billing.checkout.preview', [
            'plan'    => 'pro',
            'period'  => 'year',
            'seats'   => 1,
            'country' => 'NG',
            'code'    => 'launch20',
        ]))
        ->assertOk()
        ->assertJsonPath('due', 28800)
        ->assertJsonPath('lines.0.kind', 'item')
        ->assertJsonPath('code', null)
        ->assertJsonPath('codeError', fn ($error) => is_string($error));
});

test('paying saves the details, starts the plan and keeps an invoice', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('billing.checkout.store'), [
            ...details(),
            'plan'   => 'pro',
            'period' => 'year',
            'seats'  => 1,
            'code'   => '',
        ])
        ->assertRedirect(route('billing.done'));

    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('pro')
        ->and($payer->billingPeriod())->toBe('yearly')
        ->and($payer->renewsAt()?->isSameDay(now()->addYear()))->toBeTrue()
        ->and($payer->billing_city)->toBe('Lagos')
        ->and($payer->billingInvoices()->first())
        ->status->toBe('paid')
        ->amount->toBe(28800)
        ->one_off->toBeFalse();

    $this->actingAs($user)
        ->get(route('billing.done'))
        ->assertInertia(fn ($page) => $page
            ->component('billing/Done')
            ->where('done.plan.name', 'Pro')
            ->where('done.paid', 28800)
            ->where('done.invoice.number', fn ($number) => str_ends_with($number, '-0001')));
});

test('payment done waits while the plan has not started', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('billing.done'))
        ->assertInertia(fn ($page) => $page->where('done', null));
});

test('the billing details are checked before paying', function () {
    $this->actingAs(User::factory()->create())
        ->post(route('billing.checkout.store'), [
            ...details([
                'email'   => 'not an email',
                'country' => '',
            ]),
            'plan'   => 'pro',
            'period' => 'year',
            'seats'  => 1,
        ])
        ->assertSessionHasErrors([
            'email'   => 'Enter an email address, such as name@example.com.',
            'country' => 'Pick a country.',
        ]);

    expect(BillingInvoice::query()->count())->toBe(0);
});
