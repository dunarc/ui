<?php

namespace App\Http\Requests\Billing;

use App\Models\User;
use App\Billing\BillingDetails;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Settings › Billing › Edit: the name and address on invoices. Owners and admins.
 */
class BillingDetailsRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('manage-billing');
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return self::detailRules();
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return self::detailMessages();
    }

    public function details(): BillingDetails
    {
        return BillingDetails::from($this->validated());
    }

    /**
     * The same rules for Checkout.
     *
     * @return array<string, list<mixed>>
     */
    public static function detailRules(): array
    {
        return [
            'name'    => ['required', 'string', 'max:120'],
            'email'   => ['required', 'email', 'max:255'],
            'country' => ['required', 'string', 'size:2'],
            'address' => ['required', 'string', 'max:200'],
            'city'    => ['required', 'string', 'max:100'],
            'tax_id'  => ['nullable', 'string', 'max:40'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function detailMessages(): array
    {
        return [
            'name.required'    => 'Enter the company or your name.',
            'email.required'   => 'Enter an email for receipts.',
            'email.email'      => 'Enter an email address, such as name@example.com.',
            'country.required' => 'Pick a country.',
            'address.required' => 'Enter the street address.',
            'city.required'    => 'Enter the city.',
        ];
    }
}
