<?php

namespace App\Services;

use App\Models\Client;
use App\Models\Website;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use SplFileObject;

/**
 * Impor klien lama dari CSV. Baris valid disimpan, baris salah dilaporkan per nomor baris.
 */
class ClientImportService
{
    public const COLUMNS = ['nama', 'email', 'whatsapp', 'domain', 'paket', 'tanggal_habis'];

    private const DATE_FORMATS = ['Y-m-d', 'd/m/Y'];

    /** @return array{imported: int, errors: list<array{line: int, message: string}>} */
    public function import(string $path): array
    {
        $file = new SplFileObject($path);
        $firstLine = (string) $file->fgets();
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        $header = array_map(fn ($h) => strtolower(trim((string) $h, " \t\n\r\0\x0B\u{FEFF}")), str_getcsv($firstLine, $delimiter, '"', ''));

        if (array_diff(self::COLUMNS, $header) !== []) {
            throw ValidationException::withMessages(['file' => 'Kolom CSV wajib: '.implode(', ', self::COLUMNS).'.']);
        }

        $imported = 0;
        $errors = [];
        $seenDomains = [];
        $line = 1;

        while (! $file->eof()) {
            $line++;
            $cells = $file->fgetcsv($delimiter, '"', '');
            if ($cells === false || $cells === [null] || $cells === ['']) {
                continue;
            }

            $row = array_combine($header, array_pad(array_map(fn ($c) => trim((string) $c), $cells), count($header), ''));
            $row['whatsapp'] = $this->normalizeWhatsapp($row['whatsapp']);
            $row['domain'] = strtolower($row['domain']);

            $validator = Validator::make($row, [
                'nama' => ['required', 'max:150'],
                'email' => ['nullable', 'email', 'max:150'],
                'whatsapp' => ['nullable', 'regex:/^62\d{8,13}$/'],
                'domain' => ['required', 'max:255', 'unique:websites,domain'],
                'paket' => ['nullable', 'max:100'],
                'tanggal_habis' => ['required', 'date_format:'.implode(',', self::DATE_FORMATS)],
            ], [
                'required' => ':attribute kosong',
                'email' => 'email tidak valid',
                'regex' => 'nomor WhatsApp tidak valid',
                'unique' => 'domain sudah terdaftar',
                'date_format' => 'tanggal_habis harus YYYY-MM-DD atau DD/MM/YYYY',
            ]);

            $messages = $validator->errors()->all();
            if (in_array($row['domain'], $seenDomains, true)) {
                $messages[] = 'domain ganda di dalam file';
            }

            if ($messages !== []) {
                $errors[] = ['line' => $line, 'message' => implode('; ', $messages)];

                continue;
            }

            $seenDomains[] = $row['domain'];
            $this->save($row);
            $imported++;
        }

        return ['imported' => $imported, 'errors' => $errors];
    }

    /** @param array<string, string> $row */
    private function save(array $row): void
    {
        $expiresAt = $this->parseDate($row['tanggal_habis']);

        DB::transaction(function () use ($row, $expiresAt) {
            $attributes = ['name' => $row['nama'], 'whatsapp' => $row['whatsapp'] ?: null];
            $client = $row['email'] !== ''
                ? Client::firstOrCreate(['email' => strtolower($row['email'])], $attributes)
                : Client::create($attributes);

            Website::create([
                'client_id' => $client->id,
                'domain' => $row['domain'],
                'package' => $row['paket'] ?: null,
                'domain_expires_at' => $expiresAt,
                'hosting_expires_at' => $expiresAt,
            ]);
        });
    }

    private function parseDate(string $value): ?CarbonImmutable
    {
        foreach (self::DATE_FORMATS as $format) {
            if (CarbonImmutable::canBeCreatedFromFormat($value, '!'.$format)) {
                return CarbonImmutable::createFromFormat('!'.$format, $value) ?: null;
            }
        }

        return null;
    }

    private function normalizeWhatsapp(string $value): string
    {
        $digits = (string) preg_replace('/\D/', '', $value);

        return $digits === '' ? '' : (string) preg_replace('/^0/', '62', $digits);
    }
}
