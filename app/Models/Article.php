<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\ArticleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * @property CarbonInterface|null $published_at
 */
#[Fillable(['title', 'slug', 'category', 'excerpt', 'body', 'cover_path', 'published_at'])]
class Article extends Model
{
    /** @use HasFactory<ArticleFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['published_at' => 'datetime'];
    }

    /** Terbit = punya tanggal terbit yang sudah lewat. Tanpa tanggal = draf, tanggal depan = terjadwal. */
    /** @param Builder<Article> $query */
    public function scopePublished(Builder $query): void
    {
        $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }

    public function isPublished(): bool
    {
        return $this->published_at !== null && $this->published_at->lte(now());
    }

    /** @return array{id: int, title: string, slug: string, category: string|null, excerpt: string, cover_url: string|null, published_at: string|null} */
    public function card(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'category' => $this->category,
            'excerpt' => $this->excerpt,
            'cover_url' => $this->cover_path ? Storage::disk('public')->url($this->cover_path) : null,
            'published_at' => $this->published_at?->toIso8601String(),
        ];
    }
}
