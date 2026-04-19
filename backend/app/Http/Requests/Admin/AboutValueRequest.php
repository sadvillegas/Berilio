<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class AboutValueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('post') ? ['required'] : ['sometimes', 'required'];

        return [
            'title' => array_merge($required, ['string', 'max:255']),
            'description' => array_merge($required, ['string', 'max:2000']),
            'iconName' => array_merge($required, ['string', 'max:100']),
            'number' => array_merge($required, ['string', 'max:12']),
            'order' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
