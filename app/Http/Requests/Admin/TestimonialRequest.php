<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TestimonialRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'client_name' => ['required', 'string', 'max:100'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'website_url' => ['required', 'url:https,http', 'max:255'],
            'industry' => ['nullable', Rule::in(array_keys(config('portofolio.industries')))],
            'description' => ['nullable', 'string', 'max:300'],
            'quote' => ['nullable', 'string', 'max:1000'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'has_consent' => ['accepted_if:is_visible,1,true,on', 'boolean'],
            'is_visible' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:300'],
            'screenshot' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:600'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['has_consent.accepted_if' => 'Testimoni hanya boleh ditampilkan setelah klien mengizinkan.'];
    }
}
