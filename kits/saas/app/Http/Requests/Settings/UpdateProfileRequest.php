<?php

namespace App\Http\Requests\Settings;

use App\Rules\PhoneNumber;
use App\Actions\Phone\NormalizePhoneNumber;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'name'      => ['required', 'string', 'max:255'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'phone'     => ['nullable', 'string', new PhoneNumber],
            'timezone'  => ['nullable', 'string', 'timezone:all'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required'     => 'Enter your name.',
            'timezone.timezone' => 'Pick a time zone from the list.',
        ];
    }

    /**
     * The phone field sends +2348012345678. Numbers from elsewhere are tidied into the same shape.
     */
    protected function prepareForValidation(): void
    {
        $phone = $this->input('phone');

        if (is_string($phone) && $phone !== '') {
            $this->merge(['phone' => (new NormalizePhoneNumber)->handle($phone) ?? $phone]);
        }
    }
}
