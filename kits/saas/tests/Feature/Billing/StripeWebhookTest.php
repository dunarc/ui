<?php

use App\Models\User;
use App\Billing\Plans;
use App\Enums\TeamRole;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\URL;
use App\Notifications\PaymentFailed;
use Illuminate\Support\Facades\Notification;

// The events in tests/Feature/Billing/events have the shape Stripe sends, for API version 2025-03-31.basil.

beforeEach(function () {
    config([
        'billing.free_plan'      => 'starter',
        'cashier.webhook.secret' => null,
    ]);
    // @kit teams
    // A webhook comes with no team open, unlike the other requests in the tests.
    URL::defaults(['team' => null]);
    // @end
    Notification::fake();
});

/**
 * Someone on Pro whose payer is the Stripe customer in the recorded events.
 */
function customer(): User
{
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->forceFill(['stripe_id' => 'cus_Halcyon0000001'])->save();
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 10);

    return $user;
}

function stripeEvent(string $name): array
{
    return json_decode((string) file_get_contents(__DIR__."/events/{$name}.json"), true);
}

test('a failed renewal is kept, with the next try, and the people who pay hear of it', function () {
    $user = customer();

    $this->postJson(route('cashier.webhook'), stripeEvent('invoice.payment_failed'))->assertOk();

    $invoice = payerOf($user)->failedInvoice();

    expect($invoice)
        ->number->toBe('HAL-0007')
        ->description->toBe('Pro yearly, 10 seats')
        ->amount->toBe(288000)
        ->attempts->toBe(1)
        ->pay_url->toBe('https://invoice.stripe.com/i/acct_1/test_inv')
        ->and($invoice->next_attempt_at?->equalTo(Carbon::createFromTimestamp(1800086400)))->toBeTrue();

    Notification::assertSentTo($user, PaymentFailed::class, fn (PaymentFailed $notification) => $notification->toArray($user)['title'] === 'The payment for **Pro** did not go through');

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('billing.failed.plan', 'Pro')
            ->where('billing.failed.attempts', 1)
            ->where('billing.failed.canPayElsewhere', true));
});

test('the second try does not send the note again', function () {
    $user = customer();
    $event = stripeEvent('invoice.payment_failed');
    $event['data']['object']['attempt_count'] = 2;

    $this->postJson(route('cashier.webhook'), $event)->assertOk();

    Notification::assertNothingSent();
});

test('the plan keeps going while Stripe tries again', function () {
    $user = customer();
    payerOf($user)->subscription()?->forceFill(['stripe_status' => 'past_due'])->save();

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});

test('once the invoice is paid the banner goes', function () {
    $user = customer();

    $this->postJson(route('cashier.webhook'), stripeEvent('invoice.payment_failed'))->assertOk();
    $this->postJson(route('cashier.webhook'), stripeEvent('invoice.paid'))->assertOk();

    $payer = payerOf($user);

    expect($payer->failedInvoice())->toBeNull()
        ->and($payer->billingInvoices()->count())->toBe(1)
        ->and($payer->billingInvoices()->first())
        ->status->toBe('paid')
        ->paid_at->not->toBeNull();

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('billing.failed', null));
});

test('an add-on paid on Stripe\'s page is added once, however often the event comes', function () {
    $user = customer();
    $before = payerOf($user)->storageLimit();

    $this->postJson(route('cashier.webhook'), stripeEvent('checkout.session.completed'))->assertOk();
    $this->postJson(route('cashier.webhook'), stripeEvent('checkout.session.completed'))->assertOk();

    expect(payerOf($user)->refresh()->storageLimit() - $before)->toBe(200 * 1024 ** 3);
});

test('events for customers the app does not know are ignored', function () {
    $event = stripeEvent('invoice.payment_failed');
    $event['data']['object']['customer'] = 'cus_Someone0000000';

    $this->postJson(route('cashier.webhook'), $event)->assertOk();

    Notification::assertNothingSent();
});
// @kit teams

test('members of the team see nothing of a failed payment', function () {
    $owner = customer();
    $member = User::factory()->inTeam($owner->currentTeamOrFail(), TeamRole::Member)->create();

    $this->postJson(route('cashier.webhook'), stripeEvent('invoice.payment_failed'))->assertOk();

    Notification::assertNotSentTo($member, PaymentFailed::class);
    $this->actingAs($member->refresh())
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page->where('billing.failed', null));
});
// @end
