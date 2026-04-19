<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class AboutStoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'body' => ['sometimes', 'required', 'string', 'max:10000'],
            'imagePrimary' => ['sometimes', 'required', 'string', 'max:2048'],
            'imageSecondary' => ['sometimes', 'required', 'string', 'max:2048'],
        ];
    }
}
