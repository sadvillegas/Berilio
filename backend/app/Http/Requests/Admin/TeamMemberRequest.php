<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class TeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('post') ? ['required'] : ['sometimes', 'required'];

        return [
            'name' => array_merge($required, ['string', 'max:255']),
            'role' => array_merge($required, ['string', 'max:255']),
            'background' => array_merge($required, ['string', 'max:2000']),
            'bio' => array_merge($required, ['string', 'max:4000']),
            'image' => array_merge($required, ['string', 'max:2048']),
            'order' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
