<?php

namespace App\Http\Requests\Settings;

use App\Models\User;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

class DeleteAccountRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var User $user */
        $user = $this->user();

        return [
            'email' => [
                'required',
                'string',
                Rule::in([$user->email]),
            ],
            'password' => [
                Rule::requiredIf($user->hasPassword()),
                'nullable',
                'current_password:web',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required'            => 'Type your email address to confirm.',
            'email.in'                  => 'Type your email address exactly as it shows.',
            'password.required'         => 'Enter your password.',
            'password.current_password' => 'That is not your password.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => mb_strtolower(trim($this->string('email')->toString()))]);
    }
}
