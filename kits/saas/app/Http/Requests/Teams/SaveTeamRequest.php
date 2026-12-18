<?php

namespace App\Http\Requests\Teams;

use App\Models\Team;
use App\Models\User;
use App\Rules\TeamAddress;
use Illuminate\Support\Str;
use Illuminate\Foundation\Http\FormRequest;

/**
 * A new team from the switcher, or Settings › General.
 */
class SaveTeamRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:60'],
            'slug' => ['required', 'string', new TeamAddress($this->team())],
            // Only when a team is made. Settings › General saves the logo on its own.
            'logo' => ['nullable', 'image', 'mimes:webp,png,jpg,jpeg', 'max:5120', 'dimensions:min_width=128,min_height=128'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Give the team a name.',
            'name.max'      => 'Keep the name under 60 characters.',
            'slug.required' => 'Give the team an address.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $name = is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name');
        $slug = is_string($this->input('slug')) ? Str::lower(trim($this->input('slug'))) : null;

        $this->merge([
            'name' => $name,
            // A new team can leave its address out, and gets one made from its name.
            'slug' => $slug ?: (is_string($name) && $name !== '' ? Team::addressFor($name) : null),
        ]);
    }

    /**
     * The team being changed, or null for a new one.
     */
    private function team(): ?Team
    {
        /** @var User $user */
        $user = $this->user();

        return $this->routeIs('settings.team.update') ? $user->currentTeamOrFail() : null;
    }
}
