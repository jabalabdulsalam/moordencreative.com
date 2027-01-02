<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class OrderRequest extends FormRequest
{
    public const PAGE_OPTIONS = ['Beranda', 'Tentang Kami', 'Produk', 'Layanan', 'Galeri', 'Berita/Blog', 'Testimoni', 'FAQ', 'Kontak'];

    private const MIN_FILL_SECONDS = 3;

    // Token lama ditolak agar bot tidak memakai ulang satu token selamanya; respons error memberi token baru.
    private const MAX_FORM_AGE_SECONDS = 7200;

    protected function prepareForValidation(): void
    {
        $digits = preg_replace('/\D/', '', (string) $this->input('whatsapp'));

        $this->merge(['whatsapp' => preg_replace('/^0/', '62', (string) $digits)]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'whatsapp' => ['required', 'regex:/^62\d{8,13}$/'],
            'email' => ['required', 'email', 'max:150'],
            'business_name' => ['required', 'string', 'max:150'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'template_id' => ['nullable', 'integer', Rule::exists('templates', 'id')->where('is_visible', true)],
            'package_id' => ['nullable', 'integer', Rule::exists('packages', 'id')->where('is_visible', true)],
            'business_profile' => ['required', 'string', 'max:2000'],
            'goals' => ['required', 'string', 'max:2000'],
            'pages' => ['required', 'array', 'min:1'],
            'pages.*' => ['string', Rule::in(self::PAGE_OPTIONS)],
            'pages_note' => ['nullable', 'string', 'max:1000'],
            'domain' => ['nullable', 'string', 'max:100'],
            'style_preferences' => ['nullable', 'string', 'max:1000'],
            'materials_url' => ['nullable', 'url:https,http', 'max:500'],
            'timeline' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'consent' => ['accepted'],
        ];
    }

    /** @return array<int, callable> */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ($this->filled('website') || ! $this->filledByHuman()) {
                $validator->errors()->add('form', 'Pesanan tidak bisa dikirim. Muat ulang halaman lalu coba lagi.');
            }
        }];
    }

    /** Penangkal spam: waktu buka formulir dienkripsi server, jadi bot tidak bisa memalsukannya. */
    private function filledByHuman(): bool
    {
        try {
            $startedAt = (int) Crypt::decryptString((string) $this->input('started_at'));
        } catch (DecryptException) {
            return false;
        }

        $age = now()->getTimestamp() - $startedAt;

        return $age >= self::MIN_FILL_SECONDS && $age <= self::MAX_FORM_AGE_SECONDS;
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'name' => 'nama pemesan',
            'whatsapp' => 'nomor WhatsApp',
            'business_name' => 'nama usaha atau lembaga',
            'category_id' => 'kategori',
            'template_id' => 'demo',
            'business_profile' => 'profil usaha',
            'goals' => 'tujuan website',
            'pages' => 'halaman',
            'materials_url' => 'tautan materi',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'required' => 'Kolom :attribute wajib diisi.',
            'email' => 'Format email belum benar.',
            'whatsapp.regex' => 'Nomor WhatsApp belum benar. Contoh: 081234567890.',
            'pages.required' => 'Pilih minimal satu halaman.',
            'url' => 'Isi dengan tautan lengkap, misalnya https://drive.google.com/...',
            'consent.accepted' => 'Centang persetujuan penggunaan data untuk melanjutkan.',
            'exists' => 'Pilihan :attribute tidak tersedia.',
            'in' => 'Pilihan halaman tidak tersedia.',
            'max' => 'Isian :attribute terlalu panjang.',
        ];
    }
}
