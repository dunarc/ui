<?php

use App\Models\User;
use App\Billing\AddOn;
use Illuminate\Support\Facades\URL;
use App\Notifications\PaymentFailed;
use LemonSqueezy\Laravel\Subscription;
use Illuminate\Support\Facades\Notification;

// The events in tests/Feature/Billing/events have the shape Lemon Squeezy sends. They were written by hand, with
// made-up ids; the plans and add-ons below use the same variant ids.

beforeEach(function () {
    config([
        'billing.free_plan'            => 'starter',
        'billing.plans.pro.yearly.id'  => '201',
        'billing.add_ons.storage.id'   => '401',
        'lemon-squeezy.signing_secret' => null,
    ]);
    // @kit teams
    // A webhook comes with no team open, unlike the other requests in the tests.
    URL::defaults(['team' => null]);
    // @end
    Notification::fake();
});

/**
 * Someone on Pro yearly with 10 seats, whose payer is the Lemon Squeezy customer in the events.
 */
function lemonCustomer(): User
{
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->customer()->create(['lemon_squeezy_id' => '66001']);
    $payer->subscriptions()->create([
        'type'             => Subscription::DEFAULT_TYPE,
        'lemon_squeezy_id' => '55001',
        'status'           => Subscription::STATUS_ACTIVE,
        'product_id'       => '12001',
        'variant_id'       => '201',
        'quantity'         => 10,
        'item_id'          => '9001',
        'renews_at'        => '2027-01-15 09:00:00',
    ]);

    return $user;
}

/**
 * An event, with the payer in its custom data, as the kit's checkouts send it.
 */
function lemonEvent(string $name, User $user): array
{
    $event = json_decode((string) file_get_contents(__DIR__."/events/{$name}.json"), true);
    $payer = payerOf($user);
    $event['meta']['custom_data'] = [
        'billable_id'   => (string) $payer->getKey(),
        'billable_type' => $payer->getMorphClass(),
    ];

    return $event;
}

test('a payment for the plan is kept as an invoice', function () {
    $user = lemonCustomer();

    $this->postJson(route('lemon-squeezy.webhook'), lemonEvent('subscription_payment_success', $user))->assertOk();

    expect(payerOf($user)->billingInvoices()->sole())
        ->provider_id->toBe('invoice:88001')
        ->description->toBe('Pro yearly, 10 seats')
        ->amount->toBe(288000)
        ->status->toBe('paid')
        ->pdf_url->toBe('https://app.lemonsqueezy.com/my-orders/2b1f/subscription-invoice/88001?signature=test');
});

test('a failed renewal is kept and the people who pay hear of it once', function () {
    $user = lemonCustomer();

    $first = lemonEvent('subscription_payment_failed', $user);
    // Lemon Squeezy tries again days later, and the invoice it sends then has a later updated_at.
    $second = $first;
    $second['data']['attributes']['updated_at'] = '2027-01-18T09:00:04.000000Z';

    $this->postJson(route('lemon-squeezy.webhook'), $first)->assertOk();
    $this->postJson(route('lemon-squeezy.webhook'), $second)->assertOk();
    // The same event sent again is not another try.
    $this->postJson(route('lemon-squeezy.webhook'), $second)->assertOk();

    expect(payerOf($user)->failedInvoice())
        ->amount->toBe(288000)
        ->attempts->toBe(2);

    Notification::assertSentToTimes($user, PaymentFailed::class, 1);
});

test('once the payment is recovered the banner goes', function () {
    $user = lemonCustomer();
    $recovered = lemonEvent('subscription_payment_success', $user);
    $recovered['meta']['event_name'] = 'subscription_payment_recovered';

    $this->postJson(route('lemon-squeezy.webhook'), lemonEvent('subscription_payment_failed', $user))->assertOk();
    $this->postJson(route('lemon-squeezy.webhook'), $recovered)->assertOk();

    expect(payerOf($user)->failedInvoice())->toBeNull();
});

test('the plan keeps going while Lemon Squeezy tries again', function () {
    $user = lemonCustomer();
    payerOf($user)->subscription()?->forceFill(['status' => Subscription::STATUS_PAST_DUE])->save();

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});

test('the seats and the renewal follow the subscription', function () {
    $user = lemonCustomer();
    $event = lemonEvent('subscription_updated', $user);
    $event['data']['attributes']['first_subscription_item']['quantity'] = 12;

    $this->postJson(route('lemon-squeezy.webhook'), $event)->assertOk();

    $payer = payerOf($user)->refresh();

    expect($payer->subscription()?->getAttribute('quantity'))->toBe(12)
        ->and($payer->renewsAt()?->toDateString())->toBe('2028-01-15')
        ->and($payer->card()['last4'] ?? null)->toBe('4242');
});

test('an add-on paid in the overlay is kept once, with its receipt', function () {
    $user = lemonCustomer();
    $before = payerOf($user)->addOnStorageGb();

    $this->postJson(route('lemon-squeezy.webhook'), lemonEvent('order_created', $user))->assertOk();

    $payer = payerOf($user);

    expect($payer->addOnStorageGb())->toBe($before + 200)
        ->and($payer->billingInvoices()->sole())
        ->description->toBe(AddOn::find('storage')?->describe(2))
        ->number->toBe('1042')
        ->one_off->toBeTrue();
});
