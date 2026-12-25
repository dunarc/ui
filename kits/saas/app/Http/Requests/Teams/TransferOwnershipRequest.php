<?php

namespace App\Http\Requests\Teams;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

/**
 * "Transfer ownership": the new owner, and the owner's password. Only the owner.
 */
class TransferOwnershipRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('delete', $user->currentTeamOrFail());
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'user_id'  => ['required', 'integer'],
            'password' => ['required', 'string', 'current_password'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'user_id.required'          => 'Pick the new owner.',
            'password.current_password' => 'That is not your password.',
        ];
    }
}
