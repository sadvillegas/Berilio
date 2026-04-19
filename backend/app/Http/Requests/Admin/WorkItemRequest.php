<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class WorkItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('post') ? ['required'] : ['sometimes', 'required'];
        $descriptionRule = $this->isMethod('post') ? ['nullable'] : ['sometimes', 'nullable'];

        return [
            'title' => array_merge($required, ['string', 'max:255']),
            'category' => array_merge($required, ['string', 'max:255']),
            'description' => array_merge($descriptionRule, ['string', 'max:5000']),
            'image' => array_merge($required, ['string', 'max:2048']),
            'order' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
