<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rule;
use App\Support\Admin\Impersonation;

/**
 * Why an admin signs in as someone, and for how long.
 */
class ImpersonationRequest extends ReasonRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'minutes' => ['required', 'integer', Rule::in(Impersonation::MINUTES)],
        ];
    }
}
