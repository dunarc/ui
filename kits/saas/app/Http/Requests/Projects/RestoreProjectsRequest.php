<?php

namespace App\Http\Requests\Projects;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Undo after deleting several projects.
 */
class RestoreProjectsRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'ids'   => ['required', 'array', 'max:200'],
            'ids.*' => ['alpha_dash'],
        ];
    }
}
