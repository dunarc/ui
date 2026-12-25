<?php

namespace App\Rules;

use App\Actions\Phone\NormalizePhoneNumber;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

final class PhoneNumber implements ValidationRule
{
    public function __construct(private readonly string $defaultRegion = 'US') {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || (new NormalizePhoneNumber)->handle($value, $this->defaultRegion) === null) {
            $fail('Enter a valid phone number.');
        }
    }
}
