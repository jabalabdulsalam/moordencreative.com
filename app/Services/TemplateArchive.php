<?php

namespace App\Services;

use App\Exceptions\InvalidTemplateArchive;
use Illuminate\Support\Facades\File;
use Throwable;
use ZipArchive;

/**
 * Mengekstrak ZIP demo template. Hanya berkas statis yang lolos; semua aturan keamanan ada di sini.
 */
class TemplateArchive
{
    public const ALLOWED_EXTENSIONS = [
        'html', 'htm', 'css', 'js',
        'jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg', 'ico',
        'woff', 'woff2', 'ttf', 'otf', 'eot',
    ];

    private const MAX_FILES = 500;

    private const MAX_BYTES = 50 * 1024 * 1024;

    /**
     * @throws InvalidTemplateArchive
     */
    public function extract(string $zipPath, string $targetDir): void
    {
        $zip = new ZipArchive;

        if ($zip->open($zipPath, ZipArchive::RDONLY) !== true) {
            throw new InvalidTemplateArchive('Berkas ZIP tidak bisa dibuka.');
        }

        try {
            $entries = $this->validatedEntries($zip);
            $this->write($zip, $entries, $targetDir);
        } finally {
            $zip->close();
        }
    }

    /**
     * @return array<string, string> nama di dalam ZIP => jalur relatif tujuan
     */
    private function validatedEntries(ZipArchive $zip): array
    {
        $names = [];
        $totalBytes = 0;

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $stat = $zip->statIndex($i);
            $name = $stat === false ? '' : $stat['name'];

            if ($name === '' || str_contains($name, '\\') || str_contains($name, "\0")) {
                throw new InvalidTemplateArchive('ZIP berisi nama berkas yang tidak valid.');
            }

            if ($name[0] === '/' || preg_match('/^[A-Za-z]:/', $name)) {
                throw new InvalidTemplateArchive("Jalur absolut tidak diizinkan: {$name}");
            }

            $segments = explode('/', rtrim($name, '/'));

            if (in_array('..', $segments, true)) {
                throw new InvalidTemplateArchive("Jalur keluar folder tidak diizinkan: {$name}");
            }

            if ($segments[0] === '__MACOSX' || end($segments) === '.DS_Store') {
                continue;
            }

            foreach ($segments as $segment) {
                if (str_starts_with($segment, '.')) {
                    throw new InvalidTemplateArchive("Berkas atau folder tersembunyi tidak diizinkan: {$name}");
                }
            }

            $zip->getExternalAttributesIndex($i, $opsys, $attr);
            if ($opsys === ZipArchive::OPSYS_UNIX && (($attr >> 16) & 0170000) === 0120000) {
                throw new InvalidTemplateArchive("Symlink tidak diizinkan: {$name}");
            }

            if (str_ends_with($name, '/')) {
                continue;
            }

            $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
                throw new InvalidTemplateArchive("Jenis berkas tidak diizinkan: {$name}");
            }

            $totalBytes += $stat['size'];
            $names[] = $name;
        }

        if (count($names) > self::MAX_FILES || $totalBytes > self::MAX_BYTES) {
            throw new InvalidTemplateArchive('ZIP terlalu besar (maks. 500 berkas, 50 MB setelah diekstrak).');
        }

        $prefix = $this->sharedFolder($names);
        $entries = [];
        foreach ($names as $name) {
            $entries[$name] = substr($name, strlen($prefix));
        }

        if (! in_array('index.html', $entries, true)) {
            throw new InvalidTemplateArchive('ZIP wajib berisi index.html di folder utama.');
        }

        return $entries;
    }

    /**
     * Template yang di-ZIP beserta foldernya ("lawfirm-01/index.html") dilepas dari folder itu.
     *
     * @param  list<string>  $names
     */
    private function sharedFolder(array $names): string
    {
        if ($names === [] || in_array('index.html', $names, true)) {
            return '';
        }

        $first = strstr($names[0], '/', true);
        if ($first === false) {
            return '';
        }

        foreach ($names as $name) {
            if (! str_starts_with($name, $first.'/')) {
                return '';
            }
        }

        return $first.'/';
    }

    /**
     * @param  array<string, string>  $entries
     */
    private function write(ZipArchive $zip, array $entries, string $targetDir): void
    {
        $remaining = self::MAX_BYTES;

        try {
            foreach ($entries as $name => $relative) {
                $destination = $targetDir.'/'.$relative;
                File::ensureDirectoryExists(dirname($destination));

                $in = $zip->getStream($name);
                $out = fopen($destination, 'wb');
                if ($in === false || $out === false) {
                    throw new InvalidTemplateArchive("Gagal mengekstrak {$name}.");
                }

                // Ukuran di header ZIP bisa palsu (zip bomb), jadi batasi jumlah byte yang benar-benar ditulis.
                $written = stream_copy_to_stream($in, $out, $remaining + 1);
                fclose($in);
                fclose($out);

                $remaining -= (int) $written;
                if ($remaining < 0) {
                    throw new InvalidTemplateArchive('ZIP terlalu besar setelah diekstrak.');
                }
            }
        } catch (Throwable $e) {
            File::deleteDirectory($targetDir);

            throw $e;
        }
    }
}
