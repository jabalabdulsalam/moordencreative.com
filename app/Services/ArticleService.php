<?php

namespace App\Services;

use App\Data\ArticleData;
use App\Models\Article;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

class ArticleService
{
    /** @return Collection<int, Article> */
    public function latest(int $limit = 3): Collection
    {
        return Article::published()->latest('published_at')->limit($limit)->get();
    }

    /** @return LengthAwarePaginator<int, Article> */
    public function paginate(int $perPage = 9, ?string $category = null): LengthAwarePaginator
    {
        return Article::published()
            ->when($category, fn ($query) => $query->where('category', $category))
            ->latest('published_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /** @return list<string> */
    public function categories(): array
    {
        return array_values(Article::published()->whereNotNull('category')->distinct()->orderBy('category')->get(['category'])
            ->map(fn (Article $a): string => $a->category ?? '')->all());
    }

    public function findPublished(string $slug): Article
    {
        return Article::published()->where('slug', $slug)->firstOrFail();
    }

    public function create(ArticleData $data): Article
    {
        return Article::create([...$data->attributes(), 'cover_path' => $data->cover?->store('articles', 'public')]);
    }

    public function update(Article $article, ArticleData $data): Article
    {
        $attributes = $data->attributes();
        $oldCover = null;

        if ($data->cover) {
            $oldCover = $article->cover_path;
            $attributes['cover_path'] = $data->cover->store('articles', 'public');
        }

        $article->update($attributes);
        $oldCover && Storage::disk('public')->delete($oldCover);

        return $article;
    }

    public function delete(Article $article): void
    {
        $article->delete();
        $article->cover_path && Storage::disk('public')->delete($article->cover_path);
    }
}
