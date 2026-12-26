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
                'preview_path' => $data->preview->store('templates', 'public'),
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
            $attributes['preview_path'] = $data->preview->store('templates', 'public');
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
