<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfilePhotoRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'photo' => ['required', 'image', 'mimes:webp,png,jpg,jpeg', 'max:5120', 'dimensions:min_width=256,min_height=256'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'photo.mimes'      => 'Choose a PNG, JPG or WebP picture.',
            'photo.max'        => 'Choose a picture under 5 MB.',
            'photo.dimensions' => 'Zoom out a little: the photo needs at least 256 px across.',
        ];
    }
}
