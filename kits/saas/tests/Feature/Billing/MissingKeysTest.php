<?php

use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
use Illuminate\Support\Facades\URL;

// A live app whose payment keys, or webhook secret, were forgotten.

beforeEach(function () {
    config([
        'billing.free_plan'         => 'starter',
        'cashier.secret'            => null,
        'cashier.api_key'           => null,
        'cashier.client_side_token' => null,
    ]);
});

test('without keys, a live app gives no plan away', function () {
    $payer = payerOf(User::factory()->create());
    $this->app['env'] = 'production';

    expect(fn () => $payer->startCheckout(Plans::find('pro'), 'yearly', 5, null, '/done', '/back'))
        ->toThrow(PaymentProblem::class, 'Payments are not set up here yet.');

    expect($payer->refresh()->plan()->key)->toBe('starter')
        ->and(BillingInvoice::query()->count())->toBe(0);
});

test('without keys, a live app changes nothing that costs money, and still lets people cancel', function () {
    $payer = payerOf(User::factory()->create());
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 5);
    $addOn = AddOn::find('storage');
    $this->app['env'] = 'production';

    $payer->cancelPlan('Too expensive');
    expect($payer->endsAt())->not->toBeNull();

    expect(fn () => $payer->changePlan(Plans::find('business'), 'yearly', 5))->toThrow(PaymentProblem::class)
        ->and(fn () => $payer->resumePlan())->toThrow(PaymentProblem::class)
        ->and(fn () => $payer->retryPayment())->toThrow(PaymentProblem::class)
        ->and(fn () => $payer->buyAddOn($addOn, 1))->toThrow(PaymentProblem::class);

    expect($payer->refresh()->plan()->key)->toBe('pro')
        ->and(BillingInvoice::query()->count())->toBe(0);
});

test('without its secret, a live app refuses every webhook', function () {
    config([
        'cashier.webhook.secret' => null,
        'cashier.webhook_secret' => null,
    ]);
    // @kit teams
    URL::defaults(['team' => null]);
    // @end
    $event = [
        'id'         => 'evt_made_up',
        'event_id'   => 'evt_made_up',
        'type'       => 'something.unknown',
        'event_type' => 'something.unknown',
    ];

    $this->postJson(route('cashier.webhook'), $event)->assertOk();

    $this->app['env'] = 'production';
    $this->postJson(route('cashier.webhook'), [
        ...$event,
        'id'       => 'evt_made_up_2',
        'event_id' => 'evt_made_up_2',
    ])->assertForbidden();

    $this->assertDatabaseCount('webhook_events', 1);
});
