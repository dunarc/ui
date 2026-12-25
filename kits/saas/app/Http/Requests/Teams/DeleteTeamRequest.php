<?php

namespace App\Http\Requests\Teams;

use App\Models\User;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Delete the team: its name is typed to confirm. Only the owner.
 */
class DeleteTeamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->person()->can('delete', $this->person()->currentTeamOrFail());
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                Rule::in([$this->person()->currentTeamOrFail()->name]),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['name.in' => 'Type the team\'s name as it is written.'];
    }

    private function person(): User
    {
        /** @var User */
        return $this->user();
    }
}
