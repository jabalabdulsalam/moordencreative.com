<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PackageRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('features'))) {
            $lines = preg_split('/\R/', $this->input('features')) ?: [];
            $this->merge(['features' => array_values(array_filter(array_map('trim', $lines)))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'tagline' => ['nullable', 'string', 'max:160'],
            'slug' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/', Rule::unique('packages')->ignore($this->route('package'))],
            'price' => ['nullable', 'integer', 'min:0'],
            'is_starting_price' => ['boolean'],
            'features' => ['required', 'array', 'min:1', 'max:30'],
            'features.*' => ['string', 'max:200'],
            'duration' => ['nullable', 'string', 'max:100'],
            'revisions' => ['nullable', 'integer', 'min:0', 'max:50'],
            'renewal_fee' => ['nullable', 'integer', 'min:0'],
            'change_fee' => ['nullable', 'integer', 'min:0'],
            'is_visible' => ['boolean'],
            'is_popular' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ];
    }
}
