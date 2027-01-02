<?php

namespace App\Services;

use App\Data\TemplateData;
use App\Exceptions\InvalidTemplateArchive;
use App\Models\Order;
use App\Models\Template;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class TemplateService
{
    public function __construct(private TemplateArchive $archive) {}

    public function create(TemplateData $data): Template
    {
        if (! $data->demo || ! $data->preview) {
            throw ValidationException::withMessages(['demo' => 'ZIP demo dan gambar pratinjau wajib diunggah.']);
        }

        $demoPath = $this->extractDemo($data->demo);

        try {
            return Template::create([
                ...$data->attributes(),
                'demo_path' => $demoPath,
                'preview_path' => $this->storePreview($data->preview->getContent()),
            ]);
        } catch (Throwable $e) {
            Storage::disk('local')->deleteDirectory($demoPath);

            throw $e;
        }
    }

    public function update(Template $template, TemplateData $data): Template
    {
        $attributes = $data->attributes();
        $oldDemo = $oldPreview = null;

        if ($data->demo) {
            $oldDemo = $template->demo_path;
            $attributes['demo_path'] = $this->extractDemo($data->demo);
        }

        if ($data->preview) {
            $oldPreview = $template->preview_path;
            $attributes['preview_path'] = $this->storePreview($data->preview->getContent());
        }

        $template->update($attributes);

        // File lama baru dihapus setelah data tersimpan, agar demo tidak pernah hilang di tengah jalan.
        $oldDemo && Storage::disk('local')->deleteDirectory($oldDemo);
        $oldPreview && Storage::disk('public')->delete($oldPreview);

        return $template;
    }

    public function delete(Template $template): void
    {
        if (Order::where('template_id', $template->id)->exists()) {
            throw ValidationException::withMessages(['template' => 'Template sudah dipakai pesanan. Sembunyikan saja.']);
        }

        $template->delete();

        $template->demo_path && Storage::disk('local')->deleteDirectory($template->demo_path);
        $template->preview_path && Storage::disk('public')->delete($template->preview_path);
    }

    /**
     * Simpan pratinjau sebagai WebP selebar maksimal 800 px: kartu katalog tampil paling lebar ~660 px.
     */
    public function storePreview(string $contents): string
    {
        $image = imagecreatefromstring($contents);
        $scaled = $image ? imagescale($image, min(800, imagesx($image))) : false;

        if (! $scaled) {
            throw ValidationException::withMessages(['preview' => 'Gambar pratinjau tidak bisa dibaca.']);
        }

        ob_start();
        imagewebp($scaled, null, 80);
        $path = 'templates/'.Str::random(40).'.webp';
        Storage::disk('public')->put($path, (string) ob_get_clean());

        return $path;
    }

    /**
     * Ubah pratinjau lama (JPG) ke WebP. Mengembalikan jumlah yang diubah.
     */
    public function optimizeExistingPreviews(): int
    {
        $templates = Template::whereNotNull('preview_path')->where('preview_path', 'not like', '%.webp')->get();

        foreach ($templates as $template) {
            $oldPreview = $template->preview_path;
            $template->update(['preview_path' => $this->storePreview(Storage::disk('public')->get($oldPreview))]);
            Storage::disk('public')->delete($oldPreview);
        }

        return $templates->count();
    }

    private function extractDemo(UploadedFile $zip): string
    {
        $directory = 'demos/'.Str::lower((string) Str::ulid());

        try {
            $this->archive->extract((string) $zip->getRealPath(), Storage::disk('local')->path($directory));
        } catch (InvalidTemplateArchive $e) {
            throw ValidationException::withMessages(['demo' => $e->getMessage()]);
        }

        return $directory;
    }
}
