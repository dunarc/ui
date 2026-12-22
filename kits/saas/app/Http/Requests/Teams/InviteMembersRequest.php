<?php

namespace App\Http\Requests\Teams;

use App\Enums\TeamRole;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Settings › Members › Invite people: addresses as chips, and one role for all of them.
 */
class InviteMembersRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'emails'   => ['required', 'array', 'min:1', 'max:20'],
            'emails.*' => ['required', 'string', 'email', 'max:255', 'distinct:ignore_case'],
            'role'     => ['required', Rule::enum(TeamRole::class)->only(TeamRole::assignable())],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'emails.required'   => 'Add at least one email address.',
            'emails.max'        => 'Invite up to 20 people at a time.',
            'emails.*.email'    => ':input is not an email address.',
            'emails.*.distinct' => ':input is in the list twice.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $emails = $this->input('emails');
        $tidy = fn ($email) => is_string($email) ? strtolower(trim($email)) : $email;

        $this->merge([
            'emails' => is_array($emails) ? array_values(array_map($tidy, $emails)) : $emails,
        ]);
    }
}
