<?php

namespace App\Rules;

use Closure;
use App\Models\Team;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * A team's address: lowercase letters, numbers and dashes, that nobody else has and the app does not use.
 */
class TeamAddress implements ValidationRule
{
    public const string PATTERN = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    public function __construct(private ?Team $except = null) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $message = self::problem(is_string($value) ? $value : '', $this->except);

        if ($message !== null) {
            $fail($message);
        }
    }

    /**
     * What is wrong with an address, in the words the form shows, or null when it is free.
     */
    public static function problem(string $slug, ?Team $except = null): ?string
    {
        if (strlen($slug) < 3 || strlen($slug) > 40) {
            return 'Use 3 to 40 characters.';
        }

        if (preg_match(self::PATTERN, $slug) !== 1) {
            return 'Use lowercase letters, numbers and dashes.';
        }

        if (Team::isReserved($slug)) {
            return 'The app uses this word. Pick another.';
        }

        if (! Team::addressIsFree($slug, $except)) {
            return 'Another team has this address. Try '.Team::addressFor($slug, $except).'.';
        }

        return null;
    }
}
