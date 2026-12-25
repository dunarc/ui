<?php

namespace App\Http\Requests\Projects;

use Illuminate\Foundation\Http\FormRequest;

class SaveMilestoneRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'title'  => [$this->isMethod('post') ? 'required' : 'sometimes', 'string', 'max:160'],
            'due_on' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'done'   => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Name the milestone.',
        ];
    }
}
