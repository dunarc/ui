<?php

namespace App\Billing;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;

/**
 * An invoice in Settings › Billing. The payment provider's webhook adds and updates it, so the page never waits
 * on the provider. One made without a provider, such as the demo's, has no provider_id and no PDF of its own.
 *
 * @property string|null $provider_id
 * @property string $number
 * @property string $description
 * @property int $amount
 * @property string $currency
 * @property bool $one_off
 * @property string $status
 * @property int $attempts
 * @property Carbon|null $next_attempt_at
 * @property string|null $pdf_url
 * @property string|null $pay_url
 * @property Carbon|null $paid_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class BillingInvoice extends Model
{
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function hasFailed(): bool
    {
        return $this->status === 'failed';
    }

    /**
     * A row of the Invoices table.
     *
     * @return array{id: int, date: string, description: string, oneOff: bool, amount: int, currency: string, status: string}
     */
    public function toRow(): array
    {
        return [
            'id'          => (int) $this->getKey(),
            'date'        => ($this->paid_at ?? $this->created_at ?? now())->toDateString(),
            'description' => $this->description,
            'oneOff'      => $this->one_off,
            'amount'      => $this->amount,
            'currency'    => $this->currency,
            'status'      => $this->status,
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'one_off'         => 'boolean',
            'next_attempt_at' => 'datetime',
            'paid_at'         => 'datetime',
        ];
    }
}
