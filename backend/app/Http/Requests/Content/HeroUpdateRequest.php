<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class HeroUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'headline' => ['sometimes', 'string', 'max:500'],
            'subheading' => ['sometimes', 'string', 'max:1000'],
            'primaryCta' => ['sometimes', 'string', 'max:100'],
            'secondaryCta' => ['sometimes', 'string', 'max:100'],
        ];
    }
}
