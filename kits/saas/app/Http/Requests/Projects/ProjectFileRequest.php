<?php

namespace App\Http\Requests\Projects;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Adding, changing or removing files. An archived project's files can be opened but not changed.
 */
class ProjectFileRequest extends FormRequest
{
    public function authorize(): bool
    {
        $project = $this->route('project');

        return $project instanceof Project && $project->archived_at === null;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return match ($this->route()?->getName()) {
            'projects.files.store', 'projects.files.replace' => [
                'file'   => ['required', 'file', 'max:'.self::maxKilobytes()],
                'edited' => ['sometimes', 'boolean'],
            ],
            'projects.files.update' => [
                'alt'         => ['nullable', 'string', 'max:1000'],
                'title'       => ['nullable', 'string', 'max:255'],
                'caption'     => ['nullable', 'string', 'max:255'],
                'description' => ['nullable', 'string', 'max:5000'],
            ],
            'projects.files.destroy' => [
                'ids'   => ['required', 'array', 'max:500'],
                'ids.*' => ['required', 'string', 'max:64'],
            ],
            default => [],
        };
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Choose a file first.',
            'file.uploaded' => 'The file did not arrive. It may be larger than the server takes.',
            'file.max'      => 'Too large. The limit is '.config('projects.files.max_mb').' MB.',
        ];
    }

    /**
     * The largest upload, for the rules and for XFilePicker's limit.
     */
    public static function maxKilobytes(): int
    {
        return (int) config('projects.files.max_mb') * 1024;
    }
}
