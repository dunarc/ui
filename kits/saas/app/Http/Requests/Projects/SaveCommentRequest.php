<?php

namespace App\Http\Requests\Projects;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class SaveCommentRequest extends FormRequest
{
    public const int BODY_MAX = 5000;

    /**
     * An archived project takes no new comments until it is brought back.
     */
    public function authorize(): bool
    {
        $project = $this->route('project');

        return $project instanceof Project && $project->archived_at === null;
    }

    /**
     * Mentions are read from the text itself. A new comment can bring files too.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        if ($this->isMethod('patch')) {
            return ['body' => ['required', 'string', 'max:'.self::BODY_MAX]];
        }

        return [
            'body'    => ['required', 'string', 'max:'.self::BODY_MAX],
            'files'   => ['sometimes', 'array', 'max:10'],
            'files.*' => ['file', 'max:'.ProjectFileRequest::maxKilobytes()],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'body.required'         => 'Write something first.',
            'files.max'             => 'Add up to 10 files at a time.',
            'files.*.max'           => 'Too large. The limit is '.config('projects.files.max_mb').' MB.',
            'body.max'              => 'Keep it under '.number_format(self::BODY_MAX).' characters.',
        ];
    }
}
