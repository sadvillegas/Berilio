<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class ServicesUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'services' => ['required', 'array'],
            'services.*.id' => ['required', 'exists:services,id'],
            'services.*.title' => ['required', 'string', 'max:255'],
            'services.*.description' => ['required', 'string', 'max:1000'],
            'services.*.type' => ['required', 'in:events,music'],
            'services.*.iconName' => ['required', 'string', 'max:100'],
            'services.*.packages' => ['sometimes', 'array'],
            'services.*.packages.*.id' => ['sometimes', 'string', 'max:100'],
            'services.*.packages.*.name' => ['nullable', 'string', 'max:255'],
            'services.*.packages.*.description' => ['nullable', 'string', 'max:2000'],
            'services.*.packages.*.bullets' => ['sometimes', 'array'],
            'services.*.packages.*.bullets.*' => ['nullable', 'string', 'max:255'],
            'services.*.packages.*.image' => ['nullable', 'string', 'max:500'],
            'services.*.packages.*.duration' => ['nullable', 'string', 'max:255'],
            'services.*.packages.*.price' => ['nullable', 'string', 'max:255'],
            'services.*.packages.*.ctaLabel' => ['nullable', 'string', 'max:255'],
            'services.*.packages.*.ctaUrl' => ['nullable', 'string', 'max:500'],
            'services.*.packages.*.notes' => ['nullable', 'string', 'max:2000'],
            'services.*.order' => ['sometimes', 'integer'],
        ];
    }
}
