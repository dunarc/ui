<?php

namespace App\Http\Requests\Settings;

use App\Models\User;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

class ChangeEmailRequest extends FormRequest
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
                'lowercase',
                'email',
                'max:255',
                Rule::notIn([$user->email]),
                Rule::unique(User::class),
            ],
            // Someone who only signs in with Google has no password to type. The link to the new address is still needed.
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
            'email.not_in'              => 'That is the address you use now.',
            'email.unique'              => 'Another account uses that address.',
            'password.current_password' => 'That is not your password.',
        ];
    }

    /**
     * Addresses are kept in lower case, as sign-in reads them.
     */
    protected function prepareForValidation(): void
    {
        $this->merge(['email' => mb_strtolower(trim($this->string('email')->toString()))]);
    }
}
