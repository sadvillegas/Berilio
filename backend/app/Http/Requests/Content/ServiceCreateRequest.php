<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class ServiceCreateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:1000'],
            'type' => ['required', 'in:events,music'],
            'iconName' => ['required', 'string', 'max:100'],
            'packages' => ['sometimes', 'array'],
            'packages.*.id' => ['sometimes', 'string', 'max:100'],
            'packages.*.name' => ['nullable', 'string', 'max:255'],
            'packages.*.description' => ['nullable', 'string', 'max:2000'],
            'packages.*.bullets' => ['sometimes', 'array'],
            'packages.*.bullets.*' => ['nullable', 'string', 'max:255'],
            'packages.*.image' => ['nullable', 'string', 'max:500'],
            'packages.*.duration' => ['nullable', 'string', 'max:255'],
            'packages.*.price' => ['nullable', 'string', 'max:255'],
            'packages.*.ctaLabel' => ['nullable', 'string', 'max:255'],
            'packages.*.ctaUrl' => ['nullable', 'string', 'max:500'],
            'packages.*.notes' => ['nullable', 'string', 'max:2000'],
            'order' => ['sometimes', 'integer'],
        ];
    }
}
