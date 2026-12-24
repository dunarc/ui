<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Why an admin is suspending someone, turning off their two-factor or deleting their account. The audit log keeps it.
 */
class ReasonRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'reason' => ['required', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['reason.required' => 'Say why. The audit log keeps it.'];
    }

    public function reason(): string
    {
        return $this->string('reason')->trim()->value();
    }
}
