<?php

namespace App\Http\Requests\Settings;

use App\Models\User;
use Illuminate\Validation\Rules\Password;
use Illuminate\Foundation\Http\FormRequest;

class SetPasswordRequest extends FormRequest
{
    /**
     * Only for someone who has never chosen a password. Everyone else changes theirs, which asks for the old one.
     */
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return ! $user->hasPassword();
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'password' => ['required', 'string', Password::default()],
        ];
    }
}
