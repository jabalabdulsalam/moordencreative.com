<?php

namespace App\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class DomainService
{
    public const EXTENSIONS = ['com', 'id', 'co.id', 'my.id', 'web.id', 'biz.id', 'or.id', 'sch.id', 'ac.id', 'net', 'org'];

    /** Mengubah input bebas ("https://www.Toko.com/") menjadi nama domain, atau null jika tidak valid. */
    public function normalize(string $input): ?string
    {
        $domain = strtolower(trim($input));
        $domain = (string) preg_replace('#^[a-z]+://#', '', $domain);
        $domain = (string) preg_replace('#^www\.#', '', explode('/', $domain)[0]);

        foreach (self::EXTENSIONS as $extension) {
            $label = substr($domain, 0, -strlen(".{$extension}"));
            if (str_ends_with($domain, ".{$extension}") && preg_match('/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/', $label)) {
                return $domain;
            }
        }

        return null;
    }

    /** RDAP: 404 berarti belum terdaftar. Hasil lain yang tidak jelas dilaporkan "unknown". */
    public function check(string $domain): string
    {
        return Cache::remember("domain-check:{$domain}", now()->addMinutes(10), function () use ($domain) {
            try {
                $status = Http::timeout(5)->acceptJson()->get("https://rdap.org/domain/{$domain}")->status();
            } catch (RequestException $e) {
                // HTTP client di sini melempar exception untuk 4xx; 404 justru berarti domain tersedia.
                $status = $e->response->status();
            } catch (Throwable) {
                return 'unknown';
            }

            return match (true) {
                $status === 404 => 'available',
                $status === 200 => 'taken',
                default => 'unknown',
            };
        });
    }
}
