<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->filled('whatsapp')) {
            $digits = (string) preg_replace('/\D/', '', (string) $this->input('whatsapp'));
            if ($digits !== '') {
                $this->merge(['whatsapp' => preg_replace('/^0/', '62', $digits)]);
            }
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'whatsapp' => ['nullable', 'regex:/^62\d{8,13}$/'],
            'notification_email' => ['nullable', 'email', 'max:150'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'hours' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:255'],
            'promo_text' => ['nullable', 'string', 'max:200'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['whatsapp.regex' => 'Nomor WhatsApp belum benar. Contoh: 081234567890.'];
    }
}
