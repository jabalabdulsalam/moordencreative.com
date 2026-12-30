<?php

namespace App\Http\Controllers;

use App\Models\Template;
use App\Services\CatalogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function __construct(private CatalogService $catalog) {}

    public function index(Request $request): Response
    {
        $category = $request->filled('kategori') ? $request->string('kategori')->toString() : null;

        return Inertia::render('public/catalog', [
            'meta' => [
                'title' => 'Katalog Template | Desain Website Siap Pakai untuk Usaha',
                'description' => 'Lihat contoh desain website untuk importir, industri pipa, kantor hukum, LSM, UMKM, sekolah, dan media. Buka demonya, lalu pesan desain yang cocok.',
            ],
            'categories' => $this->catalog->categories(),
            'activeCategory' => $category,
            'templates' => $this->catalog->paginate($category)->through(fn (Template $t) => $t->card()),
        ]);
    }

    public function show(string $slug): Response
    {
        $template = $this->catalog->findVisible($slug);

        return Inertia::render('public/demo', [
            'meta' => [
                'title' => "Demo {$template->name} | Template Website {$template->category->name}",
                'description' => $template->description ?? "Contoh tampilan website {$template->category->name} dari Moorden Creative. Data di dalam demo bersifat fiktif.",
            ],
            'template' => $template->card(),
        ]);
    }
}
