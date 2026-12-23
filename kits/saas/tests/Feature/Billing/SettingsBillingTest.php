<?php

use App\Models\User;
use App\Billing\AddOn;
use App\Billing\Plans;
use App\Actions\Demo\LoadDemoData;
use App\Actions\Demo\RemoveDemoData;

beforeEach(function () {
    config([
        'billing.free_plan' => 'starter',
        'cashier.secret'    => null,
    ]);
});

test('Settings › Billing shows the plan, the next payment, add-ons and invoices', function () {
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 1);
    $payer->buyAddOn(AddOn::find('storage'), 1);

    $this->actingAs($user)
        ->get(route('settings.show', ['section' => 'billing']))
        ->assertInertia(fn ($page) => $page
            ->where('settings.section', 'billing')
            ->where('settings.billing.plan.name', 'Pro')
            ->where('settings.billing.plan.period', 'year')
            ->where('settings.billing.next.amount', 28800)
            ->where('settings.billing.endsAt', null)
            ->has('settings.billing.addOns', 2)
            ->where('settings.billing.invoices.0.description', '100 GB more storage')
            ->where('settings.billing.invoices.0.oneOff', true)
            ->where('settings.billing.local', true)
            ->where('billing.manage', true));
});

test('the billing details are saved for the next invoices', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put(route('billing.details.update'), [
            'name'    => 'Mensah & Co',
            'email'   => 'kofi@mensah.co',
            'country' => 'GH',
            'address' => '12 Oxford Street, Osu',
            'city'    => 'Accra',
            'tax_id'  => 'C0012345678',
        ])
        ->assertSessionHas('success', 'Billing details saved.');

    expect(payerOf($user)->refresh()->billingDetails('', '')->toPage())->toBe([
        'name'    => 'Mensah & Co',
        'email'   => 'kofi@mensah.co',
        'country' => 'GH',
        'address' => '12 Oxford Street, Osu',
        'city'    => 'Accra',
        'taxId'   => 'C0012345678',
    ]);
});

test('an invoice made here opens as a page to print, and only for whoever paid it', function () {
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 1);
    $payer->buyAddOn(AddOn::find('storage'), 1);
    $invoice = $payer->billingInvoices()->first();

    $this->actingAs($user)
        ->get(route('billing.invoices.show', $invoice->id))
        ->assertOk()
        ->assertSee($invoice->number)
        ->assertSee('$40.00')
        ->assertSee('Print or save as PDF');

    $this->actingAs(User::factory()->create())
        ->get(route('billing.invoices.show', $invoice->id))
        ->assertNotFound();
});

test('an invoice from the provider opens its own PDF', function () {
    $user = User::factory()->create();
    $invoice = payerOf($user)->recordInvoice([
        'provider_id' => 'in_1QfRenewal00000001',
        'description' => 'Pro yearly',
        'amount'      => 28800,
        'status'      => 'paid',
        'pdf_url'     => 'https://pay.stripe.com/invoice/acct_1/test_inv/pdf',
    ]);

    $this->actingAs($user)
        ->get(route('billing.invoices.show', $invoice->id))
        ->assertRedirect('https://pay.stripe.com/invoice/acct_1/test_inv/pdf');
});

test('the demo data has a year of invoices, a card and a renewal next month, and takes them away again', function () {
    $user = User::factory()->create();
    iterator_to_array(app(LoadDemoData::class)->handle($user));
    $payer = payerOf($user)->refresh();

    expect($payer->billingInvoices()->count())->toBeGreaterThanOrEqual(3)
        ->and($payer->billingInvoices()->where('one_off', true)->count())->toBe(1)
        ->and($payer->card())->toBe([
            'brand'   => 'visa',
            'last4'   => '4242',
            'expires' => '08/28',
        ])
        ->and($payer->renewsAt()?->isSameDay(now()->addMonth()))->toBeTrue()
        ->and($payer->billing_city)->toBe('Lagos');

    app(RemoveDemoData::class)->handle($user);
    $payer->refresh();

    expect($payer->billingInvoices()->count())->toBe(0)
        ->and($payer->billingAddOns()->count())->toBe(0)
        ->and($payer->card())->toBeNull()
        ->and($payer->billing_address)->toBeNull();
});
