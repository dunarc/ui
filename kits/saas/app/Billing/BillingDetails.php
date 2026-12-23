<?php

namespace App\Billing;

use Illuminate\Database\Eloquent\Model;

/**
 * The name and address that go on invoices, from Checkout or Settings › Billing. The address sets the tax.
 */
final readonly class BillingDetails
{
    public function __construct(
        public string $name,
        public string $email,
        public string $country,
        public string $address,
        public string $city,
        public ?string $taxId = null,
    ) {}

    /**
     * The details saved on whoever pays, with their own name and email until they have given others.
     */
    public static function of(Model $payer, string $name, string $email): self
    {
        $saved = fn (string $column): string => (string) $payer->getAttribute($column);

        return new self(
            name: $saved('billing_name') ?: $name,
            email: $saved('billing_email') ?: $email,
            country: $saved('billing_country'),
            address: $saved('billing_address'),
            city: $saved('billing_city'),
            taxId: $saved('billing_tax_id') ?: null,
        );
    }

    /**
     * @param  array<string, mixed>  $fields  From a Form Request: name, email, country, address, city, tax_id.
     */
    public static function from(array $fields): self
    {
        $text = fn (string $key): string => is_string($fields[$key] ?? null) ? trim($fields[$key]) : '';

        return new self(
            name: $text('name'),
            email: $text('email'),
            country: strtoupper($text('country')),
            address: $text('address'),
            city: $text('city'),
            taxId: $text('tax_id') ?: null,
        );
    }

    /**
     * The columns they are saved in, on whoever pays.
     *
     * @return array<string, string|null>
     */
    public function toColumns(): array
    {
        return [
            'billing_name'    => $this->name,
            'billing_email'   => $this->email,
            'billing_country' => $this->country,
            'billing_address' => $this->address,
            'billing_city'    => $this->city,
            'billing_tax_id'  => $this->taxId,
        ];
    }

    /**
     * @return array{name: string, email: string, country: string, address: string, city: string, taxId: string|null}
     */
    public function toPage(): array
    {
        return [
            'name'    => $this->name,
            'email'   => $this->email,
            'country' => $this->country,
            'address' => $this->address,
            'city'    => $this->city,
            'taxId'   => $this->taxId,
        ];
    }
}
