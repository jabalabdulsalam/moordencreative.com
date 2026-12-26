<?php

namespace App\Http\Controllers;

use App\Models\Template;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DemoController extends Controller
{
    private const MIME = [
        'html' => 'text/html; charset=utf-8', 'htm' => 'text/html; charset=utf-8',
        'css' => 'text/css; charset=utf-8', 'js' => 'text/javascript; charset=utf-8',
        'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif',
        'webp' => 'image/webp', 'avif' => 'image/avif', 'svg' => 'image/svg+xml', 'ico' => 'image/x-icon',
        'woff' => 'font/woff', 'woff2' => 'font/woff2', 'ttf' => 'font/ttf', 'otf' => 'font/otf',
        'eot' => 'application/vnd.ms-fontobject',
    ];

    public function __invoke(Request $request, string $template, ?string $path = null): BinaryFileResponse|RedirectResponse
    {
        // Rute demo berjalan tanpa grup middleware web (termasuk route model binding).
        $template = Template::where('slug', $template)->firstOrFail();
        abort_if($template->demo_path === null, 404);

        // Tanpa nama berkas, tautan relatif di index.html akan mengarah ke luar folder template.
        if ($path === null || $path === '' || str_ends_with($path, '/')) {
            return redirect()->route('demo.show', [$template->slug, ($path ?? '').'index.html']);
        }

        $base = realpath(Storage::disk('local')->path($template->demo_path));
        $file = $base ? realpath($base.DIRECTORY_SEPARATOR.$path) : false;
        $mime = self::MIME[strtolower(pathinfo($path, PATHINFO_EXTENSION))] ?? null;

        abort_unless($base && $file && $mime && str_starts_with($file, $base.DIRECTORY_SEPARATOR) && is_file($file), 404);

        // no-cache: ZIP baru memakai alamat yang sama, jadi browser wajib cek ulang (dapat 304 jika tidak berubah).
        $response = response()->file($file, [
            'Content-Type' => $mime,
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => 'sandbox allow-scripts allow-forms allow-popups allow-modals; frame-ancestors '.config('app.url'),
            'Cache-Control' => 'no-cache, public',
        ]);
        $response->setAutoLastModified()->isNotModified($request);

        return $response;
    }
}
