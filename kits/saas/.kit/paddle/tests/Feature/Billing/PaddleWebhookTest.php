<?php

use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use Laravel\Paddle\Subscription;
use Illuminate\Support\Facades\URL;
use App\Notifications\PaymentFailed;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;

// The events in tests/Feature/Billing/events have the shape Paddle sends for API version 1. They were written by
// hand, with the price ids of config/billing.php in place of Paddle's own pri_ ids.

beforeEach(function () {
    config([
        'billing.free_plan'      => 'starter',
        'cashier.webhook_secret' => null,
    ]);
    // @kit teams
    // A webhook comes with no team open, unlike the other requests in the tests.
    URL::defaults(['team' => null]);
    // @end
    Notification::fake();
});

/**
 * Someone on Pro yearly with 10 seats, whose payer is the Paddle customer in the events.
 */
function paddleCustomer(): User
{
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->customer()->create([
        'paddle_id' => 'ctm_01jhalcyon00000000000001',
        'name'      => 'Halcyon Studio',
        'email'     => 'billing@halcyon.studio',
    ]);

    $subscription = $payer->subscriptions()->create([
        'type'      => 'default',
        'paddle_id' => 'sub_01jhalcyon00000000000001',
        'status'    => Subscription::STATUS_ACTIVE,
    ]);
    $subscription->items()->create([
        'product_id' => 'pro_01jhalcyon00000000000001',
        'price_id'   => (string) Plans::find('pro')?->priceId('yearly'),
        'status'     => 'active',
        'quantity'   => 10,
    ]);

    return $user;
}

function paddleEvent(string $name): array
{
    return json_decode((string) file_get_contents(__DIR__."/events/{$name}.json"), true);
}

test('a payment Paddle took is kept as an invoice, with its card', function () {
    config(['billing.plans.pro.per' => 'seat']);
    $user = paddleCustomer();

    $this->postJson(route('cashier.webhook'), paddleEvent('transaction.completed'))->assertOk();

    $payer = payerOf($user)->refresh();
    $invoice = $payer->billingInvoices()->sole();

    expect($invoice)
        ->provider_id->toBe('txn_01jhalcyon00000000000001')
        ->number->toBe('325-10007')
        ->description->toBe('Pro yearly, 10 seats')
        ->amount->toBe(288000)
        ->status->toBe('paid')
        ->and($payer->card())->toBe([
            'brand'   => 'visa',
            'last4'   => '4242',
            'expires' => '08/28',
        ]);
});

test('a failed renewal is kept and the people who pay hear of it once', function () {
    config(['billing.plans.pro.per' => 'seat']);
    $user = paddleCustomer();

    $this->postJson(route('cashier.webhook'), paddleEvent('transaction.past_due'))->assertOk();
    $this->postJson(route('cashier.webhook'), paddleEvent('transaction.past_due'))->assertOk();

    $invoice = payerOf($user)->failedInvoice();

    expect($invoice)
        ->description->toBe('Pro yearly, 10 seats')
        ->amount->toBe(288000)
        ->attempts->toBe(1)
        ->next_attempt_at->toBeNull();

    Notification::assertSentToTimes($user, PaymentFailed::class, 1);

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('billing.failed.plan', 'Pro')
            ->where('billing.failed.canPayElsewhere', false));
});

test('the plan keeps going while Paddle tries again', function () {
    $user = paddleCustomer();
    payerOf($user)->subscription()?->forceFill(['status' => Subscription::STATUS_PAST_DUE])->save();

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});

test('once the payment goes through the banner goes', function () {
    $user = paddleCustomer();

    $this->postJson(route('cashier.webhook'), paddleEvent('transaction.past_due'))->assertOk();
    $this->postJson(route('cashier.webhook'), paddleEvent('transaction.completed'))->assertOk();

    $payer = payerOf($user);

    expect($payer->failedInvoice())->toBeNull()
        ->and($payer->billingInvoices()->count())->toBe(1);
});

test('an add-on paid in the overlay is kept once', function () {
    $user = paddleCustomer();
    $before = payerOf($user)->addOnStorageGb();
    $event = paddleEvent('transaction.completed');
    $event['data']['id'] = 'txn_01jhalcyon00000000000002';
    $event['data']['origin'] = 'web';
    $event['data']['subscription_id'] = null;
    $event['data']['items'] = [
        [
            'price'    => [
                'id'         => (string) AddOn::find('storage')?->priceId(),
                'product_id' => 'pro_01jhalcyon00000000000002',
            ],
            'quantity' => 2,
        ],
    ];

    $this->postJson(route('cashier.webhook'), $event)->assertOk();
    $this->postJson(route('cashier.webhook'), $event)->assertOk();

    $payer = payerOf($user);

    expect($payer->addOnStorageGb())->toBe($before + 200)
        ->and($payer->billingInvoices()->sole())
        ->description->toBe(AddOn::find('storage')?->describe(2))
        ->one_off->toBeTrue();
});

test('changing the card makes no invoice, but keeps the new card', function () {
    $user = paddleCustomer();
    $event = paddleEvent('transaction.completed');
    $event['data']['origin'] = 'subscription_payment_method_change';
    $event['data']['payments'][0]['method_details']['card']['last4'] = '1881';

    $this->postJson(route('cashier.webhook'), $event)->assertOk();

    $payer = payerOf($user)->refresh();

    expect($payer->billingInvoices()->count())->toBe(0)
        ->and($payer->card()['last4'] ?? null)->toBe('1881');
});

test('the renewal date follows the subscription', function () {
    $user = paddleCustomer();

    $this->postJson(route('cashier.webhook'), paddleEvent('subscription.updated'))->assertOk();

    expect(payerOf($user)->renewsAt()?->toDateString())->toBe('2028-01-15');
});
// @kit admin

test('a refund made in Paddle is kept, and undone when Paddle turns it down', function () {
    config(['billing.plans.pro.per' => 'seat']);
    config(['cashier.api_key' => 'pdl_sdbx_apikey_test']);
    $invoice = payerOf(paddleCustomer())->recordInvoice([
        'provider_id' => 'txn_01jhalcyon00000000000001',
        'description' => 'Pro yearly, 10 seats',
        'amount'      => 288000,
        'status'      => 'paid',
    ]);
    $status = 'pending_approval';
    Http::fake(function () use (&$status) {
        return Http::response(['data' => [[
            'status'     => $status,
            'created_at' => '2026-12-25T10:00:00Z',
            'totals'     => ['total' => '28800'],
        ]]]);
    });
    $event = fn (string $type): array => [
        'event_id'   => "evt_{$type}",
        'event_type' => $type,
        'data'       => [
            'id'             => 'adj_01jhalcyon',
            'action'         => 'refund',
            'transaction_id' => 'txn_01jhalcyon00000000000001',
        ],
    ];

    $this->postJson(route('cashier.webhook'), $event('adjustment.created'))->assertOk();
    expect($invoice->fresh()->refunded)->toBe(28800);

    $status = 'rejected';
    $this->postJson(route('cashier.webhook'), $event('adjustment.updated'))->assertOk();
    expect($invoice->fresh()->refunded)->toBe(0);
});
// @end
