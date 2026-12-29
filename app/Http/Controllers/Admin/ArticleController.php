<?php

namespace App\Http\Controllers\Admin;

use App\Data\ArticleData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ArticleRequest;
use App\Models\Article;
use App\Services\ArticleService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function __construct(private ArticleService $articles) {}

    public function index(): Response
    {
        return Inertia::render('admin/articles/index', [
            'articles' => Article::latest('id')->get()->map(fn (Article $a) => [
                ...$a->card(),
                'status' => $a->published_at === null ? 'draf' : ($a->isPublished() ? 'terbit' : 'terjadwal'),
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/articles/form', ['article' => null]);
    }

    public function store(ArticleRequest $request): RedirectResponse
    {
        $this->articles->create(ArticleData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Artikel disimpan.']);

        return to_route('admin.articles.index');
    }

    public function edit(Article $article): Response
    {
        return Inertia::render('admin/articles/form', [
            'article' => [...$article->only('id', 'title', 'slug', 'category', 'excerpt', 'body'), 'published_at' => $article->published_at?->toDateString(), 'cover_url' => $article->card()['cover_url']],
        ]);
    }

    public function update(ArticleRequest $request, Article $article): RedirectResponse
    {
        $this->articles->update($article, ArticleData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Artikel diperbarui.']);

        return to_route('admin.articles.index');
    }

    public function destroy(Article $article): RedirectResponse
    {
        $this->articles->delete($article);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Artikel dihapus.']);

        return to_route('admin.articles.index');
    }
}
