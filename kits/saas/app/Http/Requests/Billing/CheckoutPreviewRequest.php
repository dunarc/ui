<?php

namespace App\Http\Requests\Billing;

use App\Billing\BillingDetails;

/**
 * Checkout's summary, asked for again as the address or code changes. The address sets the tax.
 */
class CheckoutPreviewRequest extends PickPlanRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'country' => ['nullable', 'string', 'size:2'],
            'address' => ['nullable', 'string', 'max:200'],
            'city'    => ['nullable', 'string', 'max:100'],
            'code'    => ['nullable', 'string', 'max:60'],
        ];
    }

    public function details(): BillingDetails
    {
        return BillingDetails::from($this->validated());
    }

    public function code(): ?string
    {
        return $this->filled('code') ? strtoupper(trim($this->string('code')->toString())) : null;
    }
}
