<?php

namespace App\Http\Requests\Teams;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Settings › General › Logo. Owners and admins.
 */
class UpdateTeamLogoRequest extends FormRequest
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
            'logo' => ['required', 'image', 'mimes:webp,png,jpg,jpeg', 'max:5120', 'dimensions:min_width=128,min_height=128'],
        ];
    }
}
