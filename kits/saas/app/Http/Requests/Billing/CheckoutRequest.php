<?php

namespace App\Http\Requests\Billing;

/**
 * Checkout's Continue to payment: the plan and the billing details that go on invoices.
 */
class CheckoutRequest extends CheckoutPreviewRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            ...BillingDetailsRequest::detailRules(),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return BillingDetailsRequest::detailMessages();
    }
}
