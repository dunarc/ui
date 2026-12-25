<?php

namespace App\Http\Requests\Settings;

use App\Enums\Theme;
use App\Enums\Motion;
use App\Enums\Density;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAppearanceRequest extends FormRequest
{
    /**
     * Each choice saves on its own, so every field is optional.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'theme' => [
                'sometimes',
                Rule::enum(Theme::class),
            ],
            // Empty goes back to the app's own colour.
            'accent' => ['sometimes', 'nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'motion' => [
                'sometimes',
                Rule::enum(Motion::class),
            ],
            'density' => [
                'sometimes',
                Rule::enum(Density::class),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'accent.regex' => 'Use six hex digits, such as 5B5BD6.',
        ];
    }
}
