<?php

use App\Models\User;
use App\Billing\Money;
use App\Billing\Plans;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use App\Billing\BillingInvoice;
use App\Notifications\PaymentRefunded;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    config(['billing.free_plan' => 'starter']);
    Notification::fake();
});

/**
 * Someone on Pro for a year, paid for today.
 */
function yearlyPro(string $name = 'Lagos Ride Co'): User
{
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->forceFill(['name' => $name])->save();
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 4);

    return $user;
}

/**
 * @param  array<string, mixed>  $attributes
 */
function recordedFor(User $user, array $attributes = []): BillingInvoice
{
    return payerOf($user)->recordInvoice([
        'description' => 'Pro yearly, 4 seats',
        'amount'      => 115200,
        'status'      => 'paid',
        'paid_at'     => now(),
        ...$attributes,
    ]);
}

test('⌘K finds payments by invoice number and by who paid', function () {
    signedInAdmin();
    $invoice = recordedFor(yearlyPro(), [
        'number'  => 'KIT-0042',
        'paid_at' => now()->subMonths(3),
    ]);
    recordedFor(yearlyPro('Brightlane'));

    $found = fn (string $search) => $this->getJson(route('admin.search', ['q' => $search]))->collect()->where('group', 'Payments')->values();

    expect($found('kit-0042'))->toHaveCount(1)
        ->and($found('kit-0042')[0]['label'])->toBe('KIT-0042 · Lagos Ride Co')
        ->and($found('Lagos')->pluck('label')->all())->toBe(['KIT-0042 · Lagos Ride Co']);

    // An older payment opens on its own day, as the list starts at this month.
    $this->get($found('kit-0042')[0]['href'])
        ->assertInertia(fn ($page) => $page
            ->has('payments.data', 1)
            ->where('payments.data.0.id', $invoice->id));
});

test('the payments of this month are listed, with tabs, search and figures', function () {
    signedInAdmin();
    $user = yearlyPro();
    recordedFor($user);
    recordedFor($user, [
        'description' => 'Setup call',
        'amount'      => 15000,
        'one_off'     => true,
    ])->recordRefund(15000);
    recordedFor(yearlyPro('Brightlane'), [
        'status'  => 'failed',
        'paid_at' => null,
        'failure' => 'expired',
    ]);
    recordedFor($user, [
        'paid_at'    => now()->subYear(),
        'created_at' => now()->subYear(),
    ]);

    $this->get(route('admin.payments.index'))
        ->assertInertia(fn ($page) => $page
            ->component('admin/Payments')
            ->has('payments.data', 3)
            ->where('failed', 1)
            ->where('figures.0.value', Money::format(130200))
            ->where('figures.3.value', Money::format(15000)));

    $this->get(route('admin.payments.index', ['show' => 'failed']))
        ->assertInertia(fn ($page) => $page
            ->has('payments.data', 1)
            ->where('payments.data.0.payer.name', 'Brightlane')
            ->where('payments.data.0.because', 'Card expired'));

    $this->get(route('admin.payments.index', ['show' => 'refunds']))
        ->assertInertia(fn ($page) => $page
            ->has('payments.data', 1)
            ->where('payments.data.0.status', 'refunded')
            ->where('payments.data.0.refundable', 0));

    $this->get(route('admin.payments.index', ['search' => 'Brightlane']))
        ->assertInertia(fn ($page) => $page->has('payments.data', 1));
});

test('the list goes into a CSV file as it is filtered', function () {
    signedInAdmin();
    recordedFor(yearlyPro());
    recordedFor(yearlyPro('Brightlane'), [
        'status'  => 'failed',
        'paid_at' => null,
    ]);

    $file = $this->get(route('admin.payments.export', ['show' => 'failed']))->assertOk()->streamedContent();

    expect($file)->toContain('Brightlane')->not->toContain('Lagos Ride Co');
});

test('part of a payment can be given back, then the rest, and never more', function () {
    signedInAdmin();
    $user = yearlyPro();
    $invoice = recordedFor($user);

    $this->post(route('admin.payments.refund', $invoice), [
        'amount' => 5000,
        'reason' => 'One seat they never used',
        'email'  => true,
    ])->assertSessionHas('success');

    expect($invoice->refresh())
        ->refunded->toBe(5000)
        ->refundable()->toBe(110200)
        ->and(AdminAudit::query()->sole())
        ->kind->toBe(AuditKind::Money)
        ->text->toBe('Refunded $50.00 to Lagos Ride Co')
        ->reason->toBe('One seat they never used');
    Notification::assertSentTo($user, PaymentRefunded::class);

    $this->post(route('admin.payments.refund', $invoice), [
        'amount' => 110201,
        'reason' => 'Too much',
    ])->assertSessionHasErrors('amount');

    $this->post(route('admin.payments.refund', $invoice), [
        'amount' => 110200,
        'reason' => 'They left',
    ])->assertSessionHas('success');

    expect($invoice->refresh()->refundable())->toBe(0)
        ->and($invoice->toAdminRow()['status'])->toBe('refunded');
    Notification::assertSentToTimes($user, PaymentRefunded::class, 1);
});

test('a refund says why, and a failed payment has nothing to give back', function () {
    signedInAdmin();
    $user = yearlyPro();

    $this->post(route('admin.payments.refund', recordedFor($user)), ['amount' => 100])->assertSessionHasErrors('reason');

    $failed = recordedFor($user, [
        'status'  => 'failed',
        'paid_at' => null,
    ]);

    $this->post(route('admin.payments.refund', $failed), [
        'amount' => 100,
        'reason' => 'Why not',
    ])->assertSessionHasErrors('amount');
});

test('more time keeps the plan on after it ends', function () {
    signedInAdmin();
    $payer = payerOf(yearlyPro());

    $this->post(route('admin.payers.help', $payer->getKey()), [
        'action' => 'more-time',
        'days'   => 14,
        'reason' => 'Waiting for a new card',
    ])->assertSessionHas('success');

    $payer->subscription()->delete();
    $payer = $payer->fresh();

    expect($payer->plan()->key)->toBe('pro')
        ->and($payer->extraTimeUntil()?->toDateString())->toBe(now()->addDays(14)->toDateString())
        ->and($payer->monthlyRevenue())->toBe(0)
        ->and(AdminAudit::query()->sole()->reason)->toBe('Waiting for a new card');

    $this->travel(15)->days();

    expect($payer->fresh()->plan()->key)->toBe('starter');
});

test('an admin can take a failed payment again, and cancel a plan', function () {
    signedInAdmin();
    $user = yearlyPro();
    $payer = payerOf($user);
    recordedFor($user, [
        'status'   => 'failed',
        'paid_at'  => null,
        'attempts' => 1,
    ]);

    $this->post(route('admin.payers.help', $payer->getKey()), ['action' => 'retry'])->assertSessionHas('success');

    expect($payer->fresh()->failedInvoice())->toBeNull();

    $this->post(route('admin.payers.help', $payer->getKey()), [
        'action' => 'cancel',
        'reason' => 'Asked by email',
    ])->assertSessionHas('success');

    expect($payer->fresh()->endsAt())->not->toBeNull()
        ->and($payer->fresh()->plan()->key)->toBe('pro');
});

test('what does not apply any more is refused, and so is a change without a reason', function () {
    signedInAdmin();
    $payer = payerOf(yearlyPro());

    $this->post(route('admin.payers.help', $payer->getKey()), ['action' => 'retry'])->assertSessionHas('error');
    $this->post(route('admin.payers.help', $payer->getKey()), ['action' => 'cancel'])->assertSessionHasErrors('reason');
    $this->post(route('admin.payers.help', $payer->getKey()), [
        'action' => 'more-time',
        'days'   => 400,
        'reason' => 'A lot of time',
    ])->assertSessionHasErrors('days');

    expect(AdminAudit::query()->count())->toBe(0);
});

test('only admins see payments and can give money back', function () {
    $user = yearlyPro();
    $invoice = recordedFor($user);
    $this->actingAs($user)->withSession(['auth.password_confirmed_at' => time()]);

    $this->get(route('admin.payments.index'))->assertNotFound();
    $this->post(route('admin.payments.refund', $invoice), [
        'amount' => 100,
        'reason' => 'For me',
    ])->assertNotFound();
    $this->post(route('admin.payers.help', payerOf($user)->getKey()), ['action' => 'retry'])->assertNotFound();

    expect($invoice->refresh()->refunded)->toBe(0);
});
