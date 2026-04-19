<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class WorkCategoriesUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'categories' => ['required', 'array', 'min:1'],
            'categories.*' => ['string', 'max:80'],
        ];
    }
}
