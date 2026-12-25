<?php

namespace App\Http\Requests\Projects;

use App\Enums\ProjectStatus;
use Illuminate\Validation\Rule;
use App\Enums\ProjectVisibility;
use Illuminate\Foundation\Http\FormRequest;

/**
 * A project's fields, from the New project dialog and the edit page.
 */
class SaveProjectRequest extends FormRequest
{
    /** The most a description holds, which the edit page counts towards. */
    public const DESCRIPTION_MAX = 2000;

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:'.self::DESCRIPTION_MAX],
            'status'      => ['required', Rule::enum(ProjectStatus::class)],
            'area'        => ['nullable', 'string', 'max:40'],
            'starts_on'   => ['nullable', 'date_format:Y-m-d'],
            'due_on'      => ['nullable', 'date_format:Y-m-d', 'after_or_equal:starts_on'],
            // @kit teams
            // The People section. Only people in the team are kept.
            'owner_id'   => ['sometimes', 'integer'],
            'members'    => ['sometimes', 'array', 'max:200'],
            'members.*'  => ['integer'],
            'visibility' => ['sometimes', Rule::enum(ProjectVisibility::class)],
            // @end
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required'         => 'Give the project a name.',
            'name.max'              => 'Keep the name under 120 characters.',
            'description.max'       => 'Keep the description under 2,000 characters.',
            'due_on.after_or_equal' => 'The due date must be after the start date.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ?
                trim($this->input('name')) :
                $this->input('name'),
            'area' => is_string($this->input('area')) ?
                (trim($this->input('area')) ?: null) :
                $this->input('area'),
        ]);
    }
}
