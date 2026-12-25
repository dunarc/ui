<?php

namespace App\Billing;

use Carbon\CarbonInterface;

/**
 * What a payment comes to, before it is made: the summary in Checkout and the change-plan window. Amounts are in
 * the smallest unit of the currency, and a credit or discount is below 0.
 */
final readonly class Bill
{
    /**
     * @param  list<array{kind: string, label: string, note?: string, amount: int}>  $lines  kind is item, discount, credit or tax.
     * @param  int  $due  What is paid today.
     * @param  int|null  $then  What each payment comes to after this one, from $from.
     * @param  bool  $taxLater  True when the provider adds the tax on its own page, after this summary.
     * @param  string|null  $code  The discount code that was taken.
     * @param  string|null  $codeError  Why a code was not taken, such as "This code has ended".
     */
    public function __construct(
        public array $lines,
        public int $due,
        public string $currency,
        public ?int $then = null,
        public ?CarbonInterface $from = null,
        public bool $taxLater = false,
        public ?string $code = null,
        public ?string $codeError = null,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toPage(): array
    {
        return [
            'lines'     => $this->lines,
            'due'       => $this->due,
            'currency'  => $this->currency,
            'then'      => $this->then,
            'from'      => $this->from?->toDateString(),
            'taxLater'  => $this->taxLater,
            'code'      => $this->code,
            'codeError' => $this->codeError,
        ];
    }
}
