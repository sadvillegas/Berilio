<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class SpotlightUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'events' => ['sometimes', 'array', 'max:4'],
            'events.*' => ['integer', 'exists:works,id'],
            'recordings' => ['sometimes', 'array', 'max:2'],
            'recordings.*' => ['integer', 'exists:cultural_items,id'],
            'sessions' => ['sometimes', 'array', 'max:2'],
            'sessions.*' => ['integer', 'exists:cultural_items,id'],
        ];
    }
}
