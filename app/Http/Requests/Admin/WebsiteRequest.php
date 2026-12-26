<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WebsiteRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'domain' => ['required', 'string', 'max:255', Rule::unique('websites')->ignore($this->route('website'))],
            'package' => ['nullable', 'string', 'max:100'],
            'domain_expires_at' => ['nullable', 'date'],
            'hosting_expires_at' => ['nullable', 'date'],
        ];
    }
}
