<?php

namespace App\Http\Requests\Billing;

use App\Models\User;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The Cancel window, with the reason if one was picked. Owners and admins.
 */
class CancelPlanRequest extends FormRequest
{
    /**
     * The reasons people can pick, as the window lists them.
     */
    public const array REASONS = [
        'It costs too much',
        'We only needed it for a while',
        'Something is missing',
        'Moving to another tool',
        'Something else',
    ];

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
        return [
            'reason' => ['nullable', Rule::in(self::REASONS)],
        ];
    }

    public function reason(): ?string
    {
        return $this->filled('reason') ? $this->string('reason')->toString() : null;
    }
}
