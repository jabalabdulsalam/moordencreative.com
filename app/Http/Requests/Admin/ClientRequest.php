<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ClientRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $digits = (string) preg_replace('/\D/', '', (string) $this->input('whatsapp'));
        if ($digits !== '') {
            $this->merge(['whatsapp' => preg_replace('/^0/', '62', $digits)]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'whatsapp' => ['nullable', 'regex:/^62\d{8,13}$/'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['whatsapp.regex' => 'Nomor WhatsApp belum benar. Contoh: 081234567890.'];
    }
}
