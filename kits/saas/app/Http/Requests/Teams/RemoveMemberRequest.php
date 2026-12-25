<?php

namespace App\Http\Requests\Teams;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Taking someone out of the team. Their projects go to the person in "Give them to", or to the owner.
 */
class RemoveMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('update', $user->currentTeamOrFail());
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'give_to' => ['nullable', 'integer'],
        ];
    }
}
