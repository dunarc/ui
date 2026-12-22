<?php

namespace App\Http\Requests\Projects;

use App\Enums\ProjectStatus;
use App\Models\ProjectImport;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The steps of a CSV import: the file, the matched columns, and fixes to rows.
 */
class ImportProjectsRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return match ($this->route()?->getName()) {
            'projects.import.store' => [
                'file' => ['required', 'file', 'mimetypes:text/csv,text/plain,application/csv,application/vnd.ms-excel', 'max:'.ProjectImport::MAX_MB * 1024],
            ],
            'projects.import.update' => [
                'mapping'     => ['required', 'array'],
                'mapping.*'   => ['nullable', Rule::in(array_keys(ProjectImport::FIELDS))],
                'statuses'    => ['array'],
                'statuses.*'  => [Rule::enum(ProjectStatus::class)],
                'date_format' => ['required', Rule::in(array_keys(ProjectImport::DATE_FORMATS))],
            ],
            'projects.import.rows' => [
                'row'   => ['required', 'integer', 'min:2'],
                'field' => ['required_without:skip', Rule::in(array_keys(ProjectImport::FIELDS))],
                'value' => ['nullable', 'string', 'max:'.SaveProjectRequest::DESCRIPTION_MAX],
                'skip'  => ['sometimes', 'boolean'],
            ],
            default => [],
        };
    }

    /**
     * Each field takes one column, and every project needs a name.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        if ($this->route()?->getName() !== 'projects.import.update') {
            return [];
        }

        return [function (Validator $validator): void {
            $fields = array_values(array_filter((array) $this->input('mapping', []), is_string(...)));

            if (! in_array('name', $fields, true)) {
                $validator->errors()
                    ->add('mapping', 'Match a column to Name. Every project needs one.');
            } elseif (count($fields) !== count(array_unique($fields))) {
                $validator->errors()
                    ->add('mapping', 'Each field can take one column. Leave the others out.');
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required'  => 'Choose a CSV file first.',
            'file.mimetypes' => 'That is not a CSV file. Save the sheet as CSV first, then try again.',
            'file.max'       => 'The file is larger than '.ProjectImport::MAX_MB.' MB. Split it into smaller files.',
        ];
    }
}
