<?php

namespace App\Http\Requests\Inquiry;

use Illuminate\Foundation\Http\FormRequest;

class InquiryStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'interest' => ['required', 'in:event,music,other'],
            'eventType' => ['nullable', 'string', 'max:255'],
            'date' => ['nullable', 'date'],
            'details' => ['nullable', 'string', 'max:5000'],
            'message' => ['required', 'string', 'max:5000'],
            'budget' => ['nullable', 'string', 'max:100'],
            'source' => ['required', 'in:express,full_form'],
        ];
    }
}
