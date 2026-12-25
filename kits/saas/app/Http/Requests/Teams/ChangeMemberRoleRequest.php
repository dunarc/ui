<?php

namespace App\Http\Requests\Teams;

use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Settings › Members: someone's new role. Owners and admins.
 */
class ChangeMemberRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('update', $user->currentTeamOrFail());
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'role' => [
                'required',
                Rule::enum(TeamRole::class)->only(TeamRole::assignable()),
            ],
        ];
    }
}
