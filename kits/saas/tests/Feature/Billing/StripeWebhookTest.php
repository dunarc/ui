<?php

use App\Models\User;
use Stripe\Customer;
use App\Billing\Plans;
use Stripe\CreditNote;
use App\Enums\TeamRole;
use Stripe\StripeClient;
use Stripe\PaymentMethod;
use Illuminate\Support\Carbon;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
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
    config(['billing.plans.pro.per' => 'seat']);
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

test('the card paid with on Stripe\'s page becomes the customer\'s card, and comes off the subscription', function () {
    $user = customer();
    $stripe = new class
    {
        public object $customers;

        public object $paymentMethods;

        public object $subscriptions;

        /** @var list<array{string, array<string, mixed>}> */
        public array $calls = [];

        public function __construct()
        {
            $this->customers = fakeStripeService($this, 'customers', fn (string $id) => Customer::constructFrom([
                'id'               => $id,
                'invoice_settings' => ['default_payment_method' => null],
            ]));
            $this->paymentMethods = fakeStripeService($this, 'paymentMethods', fn (string $id) => PaymentMethod::constructFrom([
                'id'       => $id,
                'type'     => 'card',
                'customer' => 'cus_Halcyon0000001',
                'card'     => [
                    'brand'     => 'visa',
                    'last4'     => '4242',
                    'exp_month' => 12,
                    'exp_year'  => 2030,
                ],
            ]));
            $this->subscriptions = fakeStripeService($this, 'subscriptions', fn (string $id) => null);
        }
    };
    app()->bind(StripeClient::class, fn () => $stripe);

    $subscription = payerOf($user)->subscription();
    $this->postJson(route('cashier.webhook'), [
        'id'      => 'evt_card',
        'type'    => 'customer.subscription.updated',
        'created' => time(),
        'data'    => ['object' => [
            'id'                     => $subscription->stripe_id,
            'customer'               => 'cus_Halcyon0000001',
            'status'                 => 'active',
            'default_payment_method' => 'pm_1234',
            'items'                  => ['data' => [[
                'id'       => 'si_1',
                'quantity' => 10,
                'price'    => [
                    'id'      => $subscription->stripe_price,
                    'product' => 'prod_1',
                ],
            ]]],
        ]],
    ])->assertOk();

    expect(payerOf($user)->fresh())
        ->pm_type->toBe('visa')
        ->pm_last_four->toBe('4242')
        ->and($stripe->calls)->toContain(['subscriptions.update', [
            $subscription->stripe_id,
            ['default_payment_method' => ''],
        ]]);
});

/**
 * Stands in for one of Stripe's services: retrieve() answers from $found, and every call is noted.
 */
function fakeStripeService(object $stripe, string $name, Closure $found): object
{
    return new class($stripe, $name, $found)
    {
        public function __construct(private object $stripe, private string $name, private Closure $found) {}

        /**
         * @param  array<int, mixed>  $arguments
         */
        public function __call(string $method, array $arguments): mixed
        {
            $this->stripe->calls[] = ["{$this->name}.{$method}", $arguments];

            return ($this->found)(is_string($arguments[0]) ? $arguments[0] : '');
        }
    };
}

test('cashier:webhook asks Stripe for every event the kit follows', function () {
    expect(config('cashier.webhook.events'))->toContain(
        'customer.subscription.created',
        'invoice.paid',
        'invoice.payment_failed',
        'checkout.session.completed',
    );
});
// @kit admin

/**
 * A payment Stripe took, and a stand-in for Stripe that notes what it is asked.
 *
 * @return array{BillingInvoice, object}
 */
function paidThroughStripe(User $user): array
{
    config(['cashier.secret' => 'sk_test_1234']);
    $payer = payerOf($user);
    $payer->subscription()->forceFill(['stripe_id' => 'sub_1234'])->save();
    $stripe = new class extends StripeClient
    {
        /** @var list<array{string, array<int, mixed>}> */
        public array $calls = [];

        public object $creditNotes;

        public object $invoicePayments;

        public function __construct()
        {
            $this->creditNotes = fakeStripeService($this, 'creditNotes', fn () => CreditNote::constructFrom(['pdf' => 'https://pay.stripe.com/credit_notes/1/pdf']));
            $this->invoicePayments = fakeStripeService($this, 'invoicePayments', fn () => (object) ['data' => [(object) ['invoice' => 'in_1234']]]);
        }
    };
    app()->bind(StripeClient::class, fn () => $stripe);

    return [$payer->recordInvoice([
        'provider_id' => 'in_1234',
        'description' => 'Pro yearly, 10 seats',
        'amount'      => 288000,
        'status'      => 'paid',
        'paid_at'     => now(),
    ]), $stripe];
}

test('a refund from the admin is a credit note in Stripe, asked for once', function () {
    [$invoice, $stripe] = paidThroughStripe(customer());

    $note = payerOf(User::query()->sole())->refund($invoice, 28800);

    expect($note)->toBe('https://pay.stripe.com/credit_notes/1/pdf')
        ->and($invoice->refresh()->refunded)->toBe(28800)
        ->and($stripe->calls)->toBe([['creditNotes.create', [
            [
                'invoice'       => 'in_1234',
                'amount'        => 28800,
                'refund_amount' => 28800,
            ],
            ['idempotency_key' => 'refund-in_1234-28800'],
        ]]]);
});

test('a payment Stripe never took is not marked as given back', function () {
    $user = customer();
    paidThroughStripe($user);
    $other = payerOf($user)->recordInvoice([
        'description' => 'Paid by hand',
        'amount'      => 5000,
        'status'      => 'paid',
    ]);

    expect(fn () => payerOf($user)->refund($other, 5000))->toThrow(PaymentProblem::class)
        ->and($other->refresh()->refunded)->toBe(0);
});

test('a refund made in Stripe itself is kept too, and never counted twice', function () {
    [$invoice] = paidThroughStripe(customer());
    $refunded = fn (int $amount, string $id): array => [
        'id'      => $id,
        'type'    => 'charge.refunded',
        'created' => time(),
        'data'    => ['object' => [
            'id'              => 'ch_1234',
            'customer'        => 'cus_Halcyon0000001',
            'payment_intent'  => 'pi_1234',
            'amount_refunded' => $amount,
        ]],
    ];

    $this->postJson(route('cashier.webhook'), $refunded(28800, 'evt_refund_1'))->assertOk();
    $this->postJson(route('cashier.webhook'), $refunded(28800, 'evt_refund_2'))->assertOk();

    expect($invoice->refresh()->refunded)->toBe(28800);

    $this->postJson(route('cashier.webhook'), $refunded(288000, 'evt_refund_3'))->assertOk();

    expect($invoice->refresh()->refundable())->toBe(0);
});
// @end
