<?php

namespace App\Http\Requests\Admin;

use App\Billing\Money;
use App\Billing\BillingInvoice;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Giving back part of a payment, or all of it.
 */
class RefundRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            // In the smallest unit of the currency, such as cents.
            'amount' => ['required', 'integer', 'min:1', 'max:'.$this->invoice()->refundable()],
            'reason' => ['required', 'string', 'max:500'],
            'email'  => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $left = Money::format($this->invoice()->refundable(), $this->invoice()->currency);

        return [
            'amount.*'        => "Pick an amount up to {$left}.",
            'reason.required' => 'Say why. The audit log keeps it.',
        ];
    }

    public function invoice(): BillingInvoice
    {
        /** @var BillingInvoice $invoice */
        $invoice = $this->route('invoice');

        return $invoice;
    }

    public function reason(): string
    {
        return $this->string('reason')->trim()->value();
    }
}
