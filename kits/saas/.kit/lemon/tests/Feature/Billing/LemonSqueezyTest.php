<?php

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use LemonSqueezy\Laravel\Subscription;

// With Lemon Squeezy's keys in place. Http::fake() answers for its API with the parts of its responses the kit
// reads, so no test reaches Lemon Squeezy. Its variant ids are numbers, so the plans get some.

beforeEach(function () {
    config([
        'billing.free_plan'                => 'starter',
        'billing.plans.pro.yearly.id'      => '201',
        'billing.plans.business.yearly.id' => '301',
        'billing.add_ons.storage.id'       => '401',
        'lemon-squeezy.api_key'            => 'test_api_key',
        'lemon-squeezy.store'              => '77001',
    ]);
});

/**
 * Answers each call to Lemon Squeezy's API, such as "GET discounts", with the data given for it.
 *
 * @param  array<string, mixed>  $answers
 */
function fakeLemonSqueezy(array $answers): void
{
    Http::fake(function (Request $request) use ($answers) {
        $call = $request->method().' '.Str::after((string) parse_url($request->url(), PHP_URL_PATH), '/v1/');

        if (! array_key_exists($call, $answers)) {
            throw new RuntimeException("The test did not expect Lemon Squeezy to get {$call}.");
        }

        return Http::response(['data' => $answers[$call]]);
    });
}

/**
 * Someone on Pro yearly through Lemon Squeezy, with a subscription it knows.
 */
function onLemonSqueezy(): User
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
        'quantity'         => 1,
        'item_id'          => '9001',
        'renews_at'        => now()->addYear(),
    ]);

    return $user;
}

function lemonPreview(int $subtotal, int $discount, int $tax): array
{
    return [
        'attributes' => [
            'preview' => [
                'subtotal'       => $subtotal,
                'discount_total' => $discount,
                'tax'            => $tax,
                'total'          => $subtotal - $discount + $tax,
            ],
        ],
    ];
}

test('the checkout summary comes from Lemon Squeezy, with the tax and the code', function () {
    fakeLemonSqueezy([
        'GET discounts'  => [
            [
                'id'         => '5001',
                'attributes' => [
                    'code'        => 'LAUNCH20',
                    'amount'      => 20,
                    'amount_type' => 'percent',
                    'duration'    => 'once',
                    'status'      => 'published',
                ],
            ],
        ],
        'POST checkouts' => lemonPreview(28800, 5760, 1728),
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
        ->and(array_column($bill['lines'], 'kind'))->toBe(['item', 'discount', 'tax'])
        ->and($bill['lines'][1]['note'])->toBe('20% off the first year')
        ->and($bill['lines'][2]['label'])->toBe('Tax, 7.5%');

    Http::assertSent(fn (Request $request) => $request->method() === 'POST' &&
        $request['data']['attributes']['preview'] === true &&
        $request['data']['attributes']['checkout_data']['discount_code'] === 'LAUNCH20' &&
        $request['data']['attributes']['checkout_data']['billing_address'] === ['country' => 'NG'] &&
        $request['data']['relationships']['variant']['data']['id'] === '201');
});

test('a code the store does not have is turned down', function () {
    fakeLemonSqueezy([
        'GET discounts'  => [],
        'POST checkouts' => lemonPreview(28800, 0, 0),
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

test('continue to payment opens Lemon Squeezy\'s overlay', function () {
    fakeLemonSqueezy([
        'POST checkouts' => [
            'attributes' => ['url' => 'https://halcyon.lemonsqueezy.com/checkout/custom/7d1e?embed=1&signature=test'],
        ],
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
        ->assertInertiaFlash('payment.provider', 'lemon')
        ->assertInertiaFlash('payment.waiting', 'Waiting for Lemon Squeezy to confirm the payment')
        ->assertInertiaFlash('payment.done', route('billing.done'))
        ->assertInertiaFlash('payment.settings.url', 'https://halcyon.lemonsqueezy.com/checkout/custom/7d1e?embed=1&signature=test');

    $payer = payerOf($user);

    Http::assertSent(fn (Request $request) => $request['data']['attributes']['preview'] === false &&
        $request['data']['attributes']['checkout_options'] === ['embed' => true] &&
        $request['data']['attributes']['checkout_data']['email'] === 'kofi@mensah.co' &&
        $request['data']['attributes']['checkout_data']['variant_quantities'] === [
            [
                'variant_id' => 201,
                'quantity'   => 1,
            ],
        ] &&
        $request['data']['attributes']['checkout_data']['custom'] === [
            'subscription_type' => 'default',
            'billable_id'       => (string) $payer->getKey(),
            'billable_type'     => $payer->getMorphClass(),
        ]);

    // Nothing is paid until Lemon Squeezy's webhook says so.
    expect($payer->refresh()->plan()->key)->toBe('starter');
});

test('a change of plan is made at Lemon Squeezy, and the change window is worked out to the day', function () {
    $user = onLemonSqueezy();
    fakeLemonSqueezy([
        'PATCH subscriptions/55001' => [
            'attributes' => [
                'status'         => 'active',
                'product_id'     => 12002,
                'variant_id'     => 301,
                'card_brand'     => 'visa',
                'card_last_four' => '4242',
                'renews_at'      => '2028-01-15T09:00:00.000000Z',
                'ends_at'        => null,
                'trial_ends_at'  => null,
            ],
        ],
    ]);

    $this->actingAs($user)
        ->getJson(route('billing.subscription.preview', [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ]))
        ->assertOk()
        ->assertJsonPath('lines.0.kind', 'item');

    Http::assertNothingSent();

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
        $request['data']['attributes'] === [
            'variant_id'          => 301,
            'invoice_immediately' => true,
        ]);
});

test('cancelling waits for the end of the year at Lemon Squeezy', function () {
    $user = onLemonSqueezy();
    $ends = now()->addYear()->startOfSecond();
    fakeLemonSqueezy([
        'DELETE subscriptions/55001' => [
            'attributes' => [
                'status'     => 'cancelled',
                'product_id' => 12001,
                'variant_id' => 201,
                'renews_at'  => $ends->toIso8601String(),
                'ends_at'    => $ends->toIso8601String(),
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

test('an add-on always goes to Lemon Squeezy\'s overlay, even with a card on file', function () {
    $user = onLemonSqueezy();
    payerOf($user)->subscription()?->forceFill([
        'card_brand'     => 'visa',
        'card_last_four' => '4242',
    ])->save();
    fakeLemonSqueezy([
        'POST checkouts' => [
            'attributes' => ['url' => 'https://halcyon.lemonsqueezy.com/checkout/custom/9a2b?embed=1&signature=test'],
        ],
    ]);

    $this->actingAs($user)
        ->post(route('billing.add-ons.store', ['addOn' => 'storage']), [
            'quantity' => 2,
            'card'     => 'saved',
        ])
        ->assertRedirect()
        ->assertInertiaFlash('payment.settings.url', 'https://halcyon.lemonsqueezy.com/checkout/custom/9a2b?embed=1&signature=test');

    expect(payerOf($user)->billingAddOns()->count())->toBe(0);

    Http::assertSent(fn (Request $request) => $request['data']['attributes']['checkout_data']['variant_quantities'] === [
        [
            'variant_id' => 401,
            'quantity'   => 2,
        ],
    ]);
});

test('try again opens Lemon Squeezy\'s card form', function () {
    $user = onLemonSqueezy();
    fakeLemonSqueezy([
        'GET subscriptions/55001' => [
            'attributes' => [
                'urls' => ['update_payment_method' => 'https://halcyon.lemonsqueezy.com/subscription/55001/payment-details?signature=test'],
            ],
        ],
    ]);

    $this->actingAs($user)
        ->post(route('billing.payment.retry'))
        ->assertRedirect()
        ->assertInertiaFlash('payment.waiting', 'Waiting for Lemon Squeezy to save the card')
        ->assertInertiaFlash('payment.settings.url', 'https://halcyon.lemonsqueezy.com/subscription/55001/payment-details?signature=test');
});

test('a problem at Lemon Squeezy shows as a message, not an error page', function () {
    $user = onLemonSqueezy();
    Http::fake(fn () => Http::response([
        'errors' => [
            [
                'detail' => 'The variant does not belong to this product.',
                'status' => '422',
            ],
        ],
    ], 422));

    $this->actingAs($user)
        ->from(route('billing.plans'))
        ->put(route('billing.subscription.update'), [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ])
        ->assertRedirect(route('billing.plans'))
        ->assertSessionHas('error', 'Lemon Squeezy could not make this change. Try again in a moment.');

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});
