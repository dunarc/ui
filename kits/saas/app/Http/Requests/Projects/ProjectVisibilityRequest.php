<?php

namespace App\Http\Requests\Projects;

use Illuminate\Validation\Rule;
use App\Enums\ProjectVisibility;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Who can see the project, from its Members tab.
 */
class ProjectVisibilityRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'visibility' => [
                'required',
                Rule::enum(ProjectVisibility::class),
            ],
        ];
    }
}
