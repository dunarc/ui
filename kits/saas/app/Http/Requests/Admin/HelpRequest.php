<?php

namespace App\Http\Requests\Admin;

use App\Enums\HelpAction;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Foundation\Http\FormRequest;

/**
 * What an admin does for whoever pays: try the card, give more time or a discount, or cancel the plan.
 */
class HelpRequest extends FormRequest
{
    /** The days of more time to pick from. */
    public const DAYS = [7, 14, 30];

    /** The discounts to pick from, as percentages. */
    public const PERCENTS = [10, 20, 30, 50];

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'action'  => ['required', new Enum(HelpAction::class)],
            // Trying the card explains itself. The rest asks why, for the audit log.
            'reason'  => ['nullable', Rule::requiredIf($this->input('action') !== HelpAction::Retry->value), 'string', 'max:500'],
            'days'    => ['required_if:action,'.HelpAction::MoreTime->value, Rule::in(self::DAYS)],
            'percent' => ['required_if:action,'.HelpAction::Discount->value, Rule::in(self::PERCENTS)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['reason.required' => 'Say why. The audit log keeps it.'];
    }

    public function action(): HelpAction
    {
        return HelpAction::from($this->string('action')->value());
    }

    /**
     * The days of more time, or the percentage of a discount. 0 for the rest.
     */
    public function amount(): int
    {
        return match ($this->action()) {
            HelpAction::MoreTime => $this->integer('days'),
            HelpAction::Discount => $this->integer('percent'),
            default              => 0,
        };
    }

    public function reason(): ?string
    {
        return $this->string('reason')->trim()->value() ?: null;
    }
}
