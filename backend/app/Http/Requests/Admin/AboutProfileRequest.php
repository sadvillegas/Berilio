<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class AboutProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'headline' => ['sometimes', 'required', 'string', 'max:1000'],
            'subheading' => ['sometimes', 'required', 'string', 'max:2000'],
            'image' => ['sometimes', 'required', 'string', 'max:2048'],
        ];
    }
}
