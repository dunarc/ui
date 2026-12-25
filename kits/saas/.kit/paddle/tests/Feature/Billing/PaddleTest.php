<?php

use App\Models\User;
use App\Billing\Plans;
use Illuminate\Support\Str;
use Laravel\Paddle\Subscription;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

// With Paddle's keys in place. Http::fake() answers for Paddle's API with the parts of its responses the kit
// reads, so no test reaches Paddle.

beforeEach(function () {
    config([
        'billing.free_plan'         => 'starter',
        'cashier.api_key'           => 'pdl_sdbx_apikey_test',
        'cashier.client_side_token' => 'test_client_token',
        'cashier.sandbox'           => true,
    ]);
});

/**
 * Answers each call to Paddle's API, such as "GET discounts", with the data given for it.
 *
 * @param  array<string, mixed>  $answers
 */
function fakePaddle(array $answers): void
{
    Http::fake(function (Request $request) use ($answers) {
        $call = $request->method().' '.Str::after((string) parse_url($request->url(), PHP_URL_PATH), '/');

        if (! array_key_exists($call, $answers)) {
            throw new RuntimeException("The test did not expect Paddle to get {$call}.");
        }

        return Http::response(['data' => $answers[$call]]);
    });
}

/**
 * Someone on Pro yearly through Paddle, with a subscription Paddle knows.
 */
function onPaddle(): User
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
    $subscription->forceFill(['renews_at' => now()->addYear()])->save();
    $subscription->items()->create([
        'product_id' => 'pro_01jhalcyon00000000000001',
        'price_id'   => (string) Plans::find('pro')?->priceId('yearly'),
        'status'     => 'active',
        'quantity'   => 1,
    ]);

    return $user;
}

test('the checkout summary comes from Paddle, with the tax and the code', function () {
    fakePaddle([
        'GET discounts' => [
            [
                'id'                          => 'dsc_01jlaunch20',
                'code'                        => 'LAUNCH20',
                'type'                        => 'percentage',
                'amount'                      => '20',
                'recur'                       => false,
                'maximum_recurring_intervals' => null,
                'enabled_for_checkout'        => true,
            ],
        ],
        'POST pricing-preview' => [
            'details' => [
                'line_items' => [
                    [
                        'tax_rate' => '0.075',
                        'totals'   => [
                            'subtotal' => '28800',
                            'discount' => '5760',
                            'tax'      => '1728',
                            'total'    => '24768',
                        ],
                    ],
                ],
            ],
        ],
    ]);

    $bill = $this->actingAs(User::factory()->create())
        ->getJson(route('billing.checkout.preview', [
            'plan'    => 'pro',
            'period'  => 'year',
            'seats'   => 1,
            'country' => 'NG',
            'code'    => 'launch20',
        ]))
        ->assertOk()
        ->json();

    expect($bill['due'])->toBe(24768)
        ->and($bill['code'])->toBe('LAUNCH20')
        ->and($bill['taxLater'])->toBeFalse()
        ->and(array_column($bill['lines'], 'kind'))->toBe(['item', 'discount', 'tax'])
        ->and($bill['lines'][1]['note'])->toBe('20% off the first year')
        ->and($bill['lines'][2]['label'])->toBe('Tax, 7.5%');

    Http::assertSent(fn (Request $request) => str_ends_with($request->url(), 'pricing-preview') &&
        $request['discount_id'] === 'dsc_01jlaunch20' &&
        $request['address'] === ['country_code' => 'NG']);
});

test('a code Paddle does not know is turned down', function () {
    fakePaddle([
        'GET discounts'        => [],
        'POST pricing-preview' => [
            'details' => [
                'line_items' => [
                    [
                        'tax_rate' => '0',
                        'totals'   => [
                            'subtotal' => '28800',
                            'discount' => '0',
                            'tax'      => '0',
                            'total'    => '28800',
                        ],
                    ],
                ],
            ],
        ],
    ]);

    $this->actingAs(User::factory()->create())
        ->getJson(route('billing.checkout.preview', [
            'plan'   => 'pro',
            'period' => 'year',
            'seats'  => 1,
            'code'   => 'nope',
        ]))
        ->assertOk()
        ->assertJsonPath('code', null)
        ->assertJsonPath('codeError', 'This code does not work. Check it and try again.')
        ->assertJsonPath('taxLater', true);
});

test('continue to payment opens Paddle\'s overlay with everything filled in', function () {
    fakePaddle([
        'GET customers'                         => [],
        'POST customers'                        => [
            'id'    => 'ctm_01jmensah0000000000000001',
            'name'  => 'Mensah & Co',
            'email' => 'kofi@mensah.co',
        ],
        'PATCH customers/ctm_01jmensah0000000000000001' => [],
    ]);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from(route('billing.checkout', ['plan' => 'pro']))
        ->post(route('billing.checkout.store'), [
            'name'    => 'Mensah & Co',
            'email'   => 'kofi@mensah.co',
            'country' => 'NG',
            'address' => '14 Admiralty Way, Lekki Phase 1',
            'city'    => 'Lagos',
            'tax_id'  => '',
            'plan'    => 'pro',
            'period'  => 'year',
            'seats'   => 1,
            'code'    => 'LAUNCH20',
        ])
        ->assertRedirect(route('billing.checkout', ['plan' => 'pro']))
        ->assertInertiaFlash('payment.provider', 'paddle')
        ->assertInertiaFlash('payment.waiting', 'Waiting for Paddle to confirm the payment')
        ->assertInertiaFlash('payment.done', route('billing.done'))
        ->assertInertiaFlash('payment.settings.token', 'test_client_token')
        ->assertInertiaFlash('payment.settings.sandbox', true)
        ->assertInertiaFlash('payment.settings.checkout.items', [
            [
                'priceId'  => 'price_pro_yearly',
                'quantity' => 1,
            ],
        ])
        ->assertInertiaFlash('payment.settings.checkout.customer.id', 'ctm_01jmensah0000000000000001')
        ->assertInertiaFlash('payment.settings.checkout.customer.address.countryCode', 'NG')
        ->assertInertiaFlash('payment.settings.checkout.discountCode', 'LAUNCH20')
        ->assertInertiaFlash('payment.settings.checkout.settings.displayMode', 'overlay');

    // Nothing is paid until Paddle's webhook says so.
    expect(payerOf($user)->refresh()->plan()->key)->toBe('starter');
});

test('a change of plan is worked out and made by Paddle', function () {
    $user = onPaddle();
    fakePaddle([
        'PATCH subscriptions/sub_01jhalcyon00000000000001/preview' => [
            'next_billed_at' => now()->addYear()->toIso8601String(),
            'update_summary' => [
                'credit' => ['amount' => '14400'],
                'charge' => ['amount' => '26400'],
                'result' => [
                    'action' => 'charge',
                    'amount' => '12000',
                ],
            ],
        ],
        'PATCH subscriptions/sub_01jhalcyon00000000000001' => [
            'status' => 'active',
            'items'  => [
                [
                    'status'   => 'active',
                    'quantity' => 1,
                    'price'    => [
                        'id'         => 'price_business_yearly',
                        'product_id' => 'pro_01jbusiness',
                    ],
                ],
            ],
        ],
        'GET subscriptions/sub_01jhalcyon00000000000001' => [
            'next_billed_at' => '2028-01-15T09:00:00Z',
        ],
    ]);

    $bill = $this->actingAs($user)
        ->getJson(route('billing.subscription.preview', [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ]))
        ->assertOk()
        ->json();

    expect($bill['due'])->toBe(12000)
        ->and(array_column($bill['lines'], 'amount'))->toBe([26400, -14400]);

    $this->actingAs($user)
        ->put(route('billing.subscription.update'), [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ])
        ->assertSessionHas('success');

    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('business')
        ->and($payer->renewsAt()?->toDateString())->toBe('2028-01-15');

    Http::assertSent(fn (Request $request) => $request->method() === 'PATCH' &&
        str_ends_with($request->url(), 'sub_01jhalcyon00000000000001') &&
        $request['proration_billing_mode'] === 'prorated_immediately');
});

test('cancelling waits for the end of the year at Paddle', function () {
    $user = onPaddle();
    $ends = now()->addYear()->startOfSecond();
    fakePaddle([
        'POST subscriptions/sub_01jhalcyon00000000000001/cancel' => [
            'status'           => 'active',
            'scheduled_change' => [
                'action'       => 'cancel',
                'effective_at' => $ends->toIso8601String(),
            ],
        ],
    ]);

    $this->actingAs($user)
        ->delete(route('billing.subscription.destroy'), ['reason' => 'We only needed it for a while'])
        ->assertSessionHas('success');

    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('pro')
        ->and($payer->endsAt()?->equalTo($ends))->toBeTrue()
        ->and($payer->subscription()?->cancel_reason)->toBe('We only needed it for a while');
});

test('try again opens Paddle\'s card form for the payment that is due', function () {
    $user = onPaddle();
    payerOf($user)->recordInvoice([
        'provider_id' => 'txn_01jhalcyon00000000000001',
        'description' => 'Pro yearly, 1 seat',
        'amount'      => 28800,
        'status'      => 'failed',
        'attempts'    => 1,
    ]);
    fakePaddle([
        'GET subscriptions/sub_01jhalcyon00000000000001/update-payment-method-transaction' => [
            'id' => 'txn_01jcardchange0000000000001',
        ],
    ]);

    $this->actingAs($user)
        ->post(route('billing.payment.retry'))
        ->assertRedirect()
        ->assertInertiaFlash('payment.waiting', 'Waiting for Paddle to save the card')
        ->assertInertiaFlash('payment.settings.checkout.transactionId', 'txn_01jcardchange0000000000001');

    expect(payerOf($user)->failedInvoice())->not->toBeNull();
});

test('an add-on on the card on file is charged by Paddle and kept by its webhook', function () {
    $user = onPaddle();
    fakePaddle([
        'POST subscriptions/sub_01jhalcyon00000000000001/charge' => ['status' => 'active'],
    ]);

    $this->actingAs($user)
        ->post(route('billing.add-ons.store', ['addOn' => 'storage']), [
            'quantity' => 1,
            'card'     => 'saved',
        ])
        ->assertSessionHas('success', 'Paddle is taking the payment. 100 GB more storage shows here once it goes through.');

    expect(payerOf($user)->billingAddOns()->count())->toBe(0);
});

test('an invoice opens Paddle\'s own PDF', function () {
    $user = onPaddle();
    $invoice = payerOf($user)->recordInvoice([
        'provider_id' => 'txn_01jhalcyon00000000000001',
        'description' => 'Pro yearly, 1 seat',
        'amount'      => 28800,
        'status'      => 'paid',
        'paid_at'     => now(),
    ]);
    fakePaddle([
        'GET transactions/txn_01jhalcyon00000000000001/invoice' => [
            'url' => 'https://sandbox-invoices.paddle.com/invoice.pdf',
        ],
    ]);

    $this->actingAs($user)
        ->get(route('billing.invoices.show', $invoice))
        ->assertRedirect('https://sandbox-invoices.paddle.com/invoice.pdf');
});

test('a problem at Paddle shows as a message, not an error page', function () {
    // What people see. While debugging, Paddle's own reason follows it, which PaymentProblemTest covers.
    config(['app.debug' => false]);
    $user = onPaddle();
    Http::fake(fn () => Http::response([
        'error' => [
            'type'   => 'request_error',
            'code'   => 'subscription_update_when_past_due',
            'detail' => 'Subscription is past due.',
        ],
    ], 400));

    $this->actingAs($user)
        ->from(route('billing.plans'))
        ->put(route('billing.subscription.update'), [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ])
        ->assertRedirect(route('billing.plans'))
        ->assertSessionHas('error', 'Paddle could not make this change. Try again in a moment.');

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});
