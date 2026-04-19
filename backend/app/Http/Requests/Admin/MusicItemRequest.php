<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MusicItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('post') ? ['required'] : ['sometimes', 'required'];
        $catalogRules = array_merge($required, [
            'string',
            'max:255',
            Rule::unique('cultural_items', 'catalog_number')->ignore($this->route('id')),
        ]);

        return [
            'title' => array_merge($required, ['string', 'max:255']),
            'artist' => array_merge($required, ['string', 'max:255']),
            'catalogNumber' => $catalogRules,
            'format' => array_merge($required, ['string', 'max:255']),
            'type' => array_merge($required, ['in:release,mix']),
            'image' => array_merge($required, ['string', 'max:2048']),
            'provider' => array_merge($required, ['in:soundcloud,bandcamp']),
            'embedUrl' => array_merge(
                ['nullable', 'url', 'max:2048'],
                $this->isMethod('post') ? ['required_if:provider,bandcamp'] : ['sometimes']
            ),
            'externalUrl' => array_merge($required, ['url', 'max:2048']),
            'order' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
