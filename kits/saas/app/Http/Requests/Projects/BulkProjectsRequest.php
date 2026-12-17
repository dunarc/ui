<?php

namespace App\Http\Requests\Projects;

use App\Enums\ProjectStatus;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The selection bar on the projects list: one change for every selected project.
 */
class BulkProjectsRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'ids'    => ['required', 'array', 'min:1', 'max:200'],
            // Numbers, or UUIDs when the app was made with them.
            'ids.*'  => ['alpha_dash'],
            'action' => ['required', Rule::in(['status', 'due', 'archive', 'unarchive', 'delete'])],
            'status' => ['required_if:action,status', 'nullable', Rule::enum(ProjectStatus::class)],
            'due_on' => ['nullable', 'date_format:Y-m-d'],
        ];
    }
}
