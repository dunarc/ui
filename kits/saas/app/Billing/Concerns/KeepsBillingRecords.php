<?php

namespace App\Billing\Concerns;

use App\Billing\Plan;
use App\Billing\AddOn;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use App\Billing\BillingAddOn;
use App\Billing\BillingDetails;
use App\Billing\BillingInvoice;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * What whoever pays has on record here: invoices, add-ons and billing details. Every payment provider uses it.
 */
trait KeepsBillingRecords
{
    /**
     * The address the demo data puts on its invoices.
     */
    private const string DEMO_ADDRESS = '14 Admiralty Way, Lekki Phase 1';

    /**
     * Pushes the billing details to the payment provider, so its invoices and tax use them.
     */
    abstract public function syncBillingDetails(): void;

    /**
     * The card on file, or null without one.
     *
     * @return array{brand: string, last4: string, expires: string|null}|null
     */
    abstract public function card(): ?array;

    /**
     * Newest first.
     *
     * @return HasMany<BillingInvoice, $this>
     */
    public function billingInvoices(): HasMany
    {
        return $this->hasMany(BillingInvoice::class, $this->getForeignKey())->latest()->latest('id');
    }

    /**
     * @return HasMany<BillingAddOn, $this>
     */
    public function billingAddOns(): HasMany
    {
        return $this->hasMany(BillingAddOn::class, $this->getForeignKey());
    }

    /**
     * The details on invoices, with this name and email until others are saved.
     */
    public function billingDetails(string $name, string $email): BillingDetails
    {
        return BillingDetails::of($this, $name, $email);
    }

    public function saveBillingDetails(BillingDetails $details): void
    {
        $this->forceFill($details->toColumns())->save();
        $this->syncBillingDetails();
    }

    /**
     * The extra storage bought as add-ons, in gigabytes.
     */
    public function addOnStorageGb(): int
    {
        return (int) $this->billingAddOns()
            ->get()
            ->sum(fn (BillingAddOn $bought): int => $bought->quantity * (AddOn::find($bought->key)?->storageGb() ?? 0));
    }

    /**
     * Keeps an add-on that was paid for. A provider id seen before adds nothing, as when a webhook comes twice.
     */
    public function recordAddOn(AddOn $addOn, int $quantity, ?string $providerId = null): void
    {
        if ($providerId !== null && BillingAddOn::query()->where('provider_id', $providerId)->exists()) {
            return;
        }

        $this->billingAddOns()->create([
            'provider_id' => $providerId,
            'key'         => $addOn->key,
            'quantity'    => $quantity,
        ]);
    }

    /**
     * Adds an invoice, or updates the one with the same provider id.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function recordInvoice(array $attributes): BillingInvoice
    {
        $providerId = $attributes['provider_id'] ?? null;
        $invoice = is_string($providerId) ?
            $this->billingInvoices()->firstOrNew(['provider_id' => $providerId]) :
            $this->billingInvoices()->make();

        $invoice->fill([
            'currency' => config()->string('billing.currency'),
            ...$attributes,
        ]);

        if (blank($invoice->getAttribute('number'))) {
            $invoice->number = $this->nextInvoiceNumber();
        }

        // The card on file now, as the provider's news of a payment does not name one.
        if ($invoice->isDirty('status')) {
            $card = $this->card();
            $invoice->card_brand = $card['brand'] ?? null;
            $invoice->card_last4 = $card['last4'] ?? null;
        }

        $invoice->save();

        return $invoice;
    }

    /**
     * The payment that failed and is still waiting, for the banner and Settings › Billing.
     */
    public function failedInvoice(): ?BillingInvoice
    {
        $latest = $this->billingInvoices()->where('one_off', false)->first();

        return $latest?->hasFailed() ? $latest : null;
    }

    /**
     * The invoices of the demo data: last year's renewal and this year's, two seats added half way, and the storage
     * add-on. Their ids start with demo_, so they go with the demo data.
     */
    public function addDemoHistory(Plan $plan, string $period, int $seats, CarbonInterface $renewsAt): void
    {
        $renews = CarbonImmutable::instance($renewsAt);
        $yearly = $period === 'yearly';
        $started = $yearly ? $renews->subYear() : $renews->subMonth();
        $before = $plan->perSeat() ? max(1, $seats - 2) : 1;
        $line = fn (int $count): string => $plan->perSeat() ?
            "{$plan->name()} {$period}, {$count} ".Str::plural('seat', $count) :
            "{$plan->name()} {$period}";
        $records = [
            [$line($before), $plan->total($period, $before), $yearly ? $started->subYear() : $started->subMonth(), false],
            [$line($before), $plan->total($period, $before), $started, false],
        ];

        if ($seats > $before) {
            $half = $started->addDays((int) ($started->diffInDays($renews) / 2));
            $records[] = [
                ($seats - $before).' more seats, until '.$renews->format('M j'),
                (int) round($plan->total($period, $seats - $before) / 2),
                $half,
                false,
            ];
        }

        $storage = AddOn::find('storage');

        if ($storage !== null) {
            $this->recordAddOn($storage, 1, 'demo_'.Str::lower(Str::random(14)));
            $records[] = [$storage->describe(1), $storage->amount(), $started->addDays(40), true];
        }

        usort($records, fn (array $a, array $b): int => $a[2] <=> $b[2]);

        foreach ($records as [$description, $amount, $date, $oneOff]) {
            $this->recordInvoice([
                'provider_id' => 'demo_'.Str::lower(Str::random(14)),
                'description' => $description,
                'amount'      => $amount,
                'one_off'     => $oneOff,
                'status'      => 'paid',
                'paid_at'     => $date,
                'created_at'  => $date,
                'updated_at'  => $date,
            ]);
        }

        // @kit admin
        // As if they had paid since the first of these, for the admin's revenue.
        $this->planChanges()->reorder()->update(['created_at' => $records[0][2]]);
        // @end

        if (blank($this->getAttribute('billing_address'))) {
            $this->forceFill([
                'billing_country' => 'NG',
                'billing_address' => self::DEMO_ADDRESS,
                'billing_city'    => 'Lagos',
            ])->save();
        }
    }

    /**
     * Takes away the demo data's invoices and add-ons: this payer's, or everyone's.
     */
    public static function removeDemoHistory(?self $payer = null): void
    {
        foreach ([BillingInvoice::class, BillingAddOn::class] as $model) {
            $model::query()
                ->where('provider_id', 'like', 'demo_%')
                ->when($payer, fn ($query, self $payer) => $query->where($payer->getForeignKey(), $payer->getKey()))
                ->delete();
        }

        // The demo's address, unless they changed it.
        static::query()
            ->where('billing_address', self::DEMO_ADDRESS)
            ->when($payer, fn ($query, self $payer) => $query->whereKey($payer->getKey()))
            ->update([
                'billing_country' => null,
                'billing_address' => null,
                'billing_city'    => null,
            ]);
    }

    /**
     * "HAL-0004": the first letters of the name and a count, for invoices made without a provider.
     */
    private function nextInvoiceNumber(): string
    {
        $letters = preg_replace('/[^A-Za-z]/', '', (string) $this->getAttribute('name')) ?? '';
        $prefix = strtoupper(substr($letters, 0, 3)) ?: 'INV';
        $count = $this->billingInvoices()->count() + 1;

        return $prefix.'-'.str_pad((string) $count, 4, '0', STR_PAD_LEFT);
    }
}
