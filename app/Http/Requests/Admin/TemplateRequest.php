<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TemplateRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        $creating = $this->isMethod('post');

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/', Rule::unique('templates')->ignore($this->route('template'))],
            'description' => ['nullable', 'string', 'max:500'],
            'is_visible' => ['boolean'],
            'is_featured' => ['boolean'],
            'preview' => [$creating ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,webp', 'max:200'],
            'demo' => [$creating ? 'required' : 'nullable', 'file', 'mimes:zip', 'max:20480'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'slug.regex' => 'Slug hanya boleh huruf kecil, angka, dan tanda hubung.',
            'preview.max' => 'Gambar pratinjau maksimal 200 KB.',
        ];
    }
}
