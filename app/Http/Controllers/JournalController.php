<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Services\ArticleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JournalController extends Controller
{
    public function __construct(private ArticleService $articles) {}

    public function index(Request $request): Response
    {
        $category = $request->filled('kategori') ? $request->string('kategori')->toString() : null;

        return Inertia::render('public/journal', [
            'meta' => [
                'title' => $category ? "{$category} | Panduan Website untuk UMKM" : 'Blog | Tips Website dan Pemasaran Online untuk UMKM',
                'description' => $category === 'Tutorial'
                    ? 'Tutorial langkah demi langkah seputar website, domain, dan materi website untuk UMKM.'
                    : 'Panduan praktis seputar website, domain, dan pemasaran online untuk UMKM dan lembaga di Indonesia.',
            ],
            'categories' => $this->articles->categories(),
            'activeCategory' => $category,
            'articles' => $this->articles->paginate(9, $category)->through(fn (Article $a) => $a->card()),
        ]);
    }

    public function show(string $slug): Response
    {
        $article = $this->articles->findPublished($slug);

        return Inertia::render('public/article', [
            'meta' => ['title' => "{$article->title} | Blog Tips Website untuk UMKM", 'description' => $article->excerpt],
            'article' => [...$article->card(), 'body' => $article->body],
            'more' => $this->articles->latest(4)->reject(fn (Article $a) => $a->is($article))->take(3)->map(fn (Article $a) => $a->card())->values(),
        ]);
    }
}
