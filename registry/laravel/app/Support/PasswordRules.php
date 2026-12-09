<?php

namespace App\Support;

use Illuminate\Validation\Rules\Password;

final class PasswordRules
{
    /**
     * The rules XPassword lists, read from `Password::defaults()` so the form and the server always agree.
     *
     * @return array{min: int, max: int|null, mixedCase: bool, letters: bool, numbers: bool, symbols: bool}
     */
    public static function forForm(?Password $rule = null): array
    {
        $applied = ($rule ?? Password::default())->appliedRules();

        return [
            'min' => (int) $applied['min'],
            'max' => $applied['max'] === null ? null : (int) $applied['max'],
            'mixedCase' => (bool) $applied['mixedCase'],
            'letters' => (bool) $applied['letters'],
            'numbers' => (bool) $applied['numbers'],
            'symbols' => (bool) $applied['symbols'],
        ];
    }
}
