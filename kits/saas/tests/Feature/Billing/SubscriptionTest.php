<?php

use App\Models\User;
use App\Billing\Plans;
use Illuminate\Support\Carbon;

beforeEach(function () {
    config([
        'billing.free_plan' => 'starter',
        'cashier.secret'    => null,
    ]);
    $this->travelTo(Carbon::parse('2026-12-16 10:00'));
});

/**
 * Someone on Pro yearly, from today.
 */
function onPro(int $seats = 1): User
{
    $user = User::factory()->create();
    payerOf($user)->startDemoSubscription(Plans::find('pro'), 'yearly', $seats);

    return $user;
}

test('a change says what is due today, with the credit for the time not used', function () {
    $user = onPro();
    $this->travelTo(Carbon::parse('2027-06-16 10:00'));

    $bill = $this->actingAs($user)
        ->getJson(route('billing.subscription.preview', [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ]))
        ->assertOk()
        ->json();

    expect(array_column($bill['lines'], 'kind'))->toBe(['item', 'credit'])
        ->and($bill['lines'][1]['label'])->toBe('Unused Pro, Jun 16 to Dec 16')
        ->and($bill['lines'][1]['amount'])->toBeLessThan(0)
        ->and($bill['due'])->toBe($bill['lines'][0]['amount'] + $bill['lines'][1]['amount'])
        ->and($bill['then'])->toBe(52800)
        ->and($bill['from'])->toBe('2027-12-16');
});

test('changing plan moves the payer and keeps an invoice for what was paid', function () {
    $user = onPro();
    $this->travelTo(Carbon::parse('2027-06-16 10:00'));

    $this->actingAs($user)
        ->put(route('billing.subscription.update'), [
            'plan'   => 'business',
            'period' => 'year',
            'seats'  => 1,
        ])
        ->assertRedirect(route('settings.show', ['section' => 'billing']))
        ->assertSessionHas('success');

    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('business')
        ->and($payer->renewsAt()?->toDateString())->toBe('2027-12-16')
        ->and($payer->billingInvoices()->first()->description)->toStartWith('Business yearly');
});

test('a new period starts today', function () {
    $user = onPro();

    $this->actingAs($user)
        ->put(route('billing.subscription.update'), [
            'plan'   => 'pro',
            'period' => 'month',
            'seats'  => 1,
        ])
        ->assertSessionHas('success');

    $payer = payerOf($user)->refresh();

    expect($payer->billingPeriod())->toBe('monthly')
        ->and($payer->renewsAt()?->toDateString())->toBe('2027-01-16');
});

test('cancelling keeps the plan to the end of the period, and resume turns it back on', function () {
    $user = onPro();

    $this->actingAs($user)
        ->delete(route('billing.subscription.destroy'), ['reason' => 'We only needed it for a while'])
        ->assertSessionHas('success', 'Pro ends on Dec 16, 2027.');

    $payer = payerOf($user)->refresh();

    expect($payer->plan()->key)->toBe('pro')
        ->and($payer->endsAt()?->toDateString())->toBe('2027-12-16')
        ->and($payer->subscription()->cancel_reason)->toBe('We only needed it for a while');

    $this->actingAs($user)
        ->post(route('billing.subscription.resume'))
        ->assertSessionHas('success', 'Pro carries on.');

    expect(payerOf($user)->refresh()->endsAt())->toBeNull();

    $this->travelTo(Carbon::parse('2028-01-01'));

    expect(payerOf($user)->refresh()->plan()->key)->toBe('pro');
});

test('a reason must be one of the list', function () {
    $this->actingAs(onPro())
        ->delete(route('billing.subscription.destroy'), ['reason' => 'Because'])
        ->assertSessionHasErrors('reason');
});

test('an add-on bought once adds its storage and an invoice', function () {
    $user = onPro();
    $before = payerOf($user)->storageLimit();

    $this->actingAs($user)
        ->post(route('billing.add-ons.store', 'storage'), [
            'quantity' => 2,
            'card'     => 'saved',
        ])
        ->assertSessionHas('success');

    $payer = payerOf($user)->refresh();

    expect($payer->storageLimit() - $before)->toBe(200 * 1024 ** 3)
        ->and($payer->billingInvoices()->first())
        ->one_off->toBeTrue()
        ->amount->toBe(8000);
});

test('an add-on that is not on the list is not found', function () {
    $this->actingAs(onPro())
        ->post(route('billing.add-ons.store', 'gold'), [
            'quantity' => 1,
            'card'     => 'saved',
        ])
        ->assertNotFound();
});

test('the card page needs the provider keys', function () {
    $this->actingAs(onPro())
        ->from(route('settings.show', ['section' => 'billing']))
        ->get(route('billing.card'))
        ->assertRedirect(route('settings.show', ['section' => 'billing']))
        ->assertSessionHas('error');
});
// @kit teams

test('seats cannot go below the members and open invites', function () {
    $owner = onPro(3);
    $team = $owner->currentTeamOrFail();
    User::factory()->count(2)->inTeam($team)->create();

    $this->actingAs($owner)
        ->put(route('billing.subscription.update'), [
            'plan'   => 'pro',
            'period' => 'year',
            'seats'  => 2,
        ])
        ->assertSessionHasErrors(['seats' => 'Each member and open invite needs a seat. You need at least 3.']);
});

test('only owners and admins manage billing', function () {
    $owner = onPro();
    $member = User::factory()->inTeam($owner->currentTeamOrFail())->create();

    $this->actingAs($member)->get(route('billing.plans'))->assertForbidden();
    $this->actingAs($member)
        ->delete(route('billing.subscription.destroy'))
        ->assertForbidden();
    $this->actingAs($member)
        ->get(route('settings.show', ['section' => 'billing']))
        ->assertInertia(fn ($page) => $page
            ->where('settings.billing', null)
            ->where('billing.manage', false));
});
// @end
