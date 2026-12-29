<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Faq;
use App\Models\Package;
use App\Models\Template;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class CatalogService
{
    /** @return Collection<int, Template> */
    public function templates(?string $categorySlug = null): Collection
    {
        return $this->visible()
            ->when($categorySlug, fn (Builder $q) => $q->whereRelation('category', 'slug', $categorySlug))
            ->orderBy('name')
            ->get();
    }

    /** @return LengthAwarePaginator<int, Template> */
    public function paginate(?string $categorySlug = null, int $perPage = 12): LengthAwarePaginator
    {
        return $this->visible()
            ->when($categorySlug, fn (Builder $q) => $q->whereRelation('category', 'slug', $categorySlug))
            ->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();
    }

    /** @return Collection<int, Template> */
    public function featuredTemplates(int $limit = 6): Collection
    {
        $featured = $this->visible()->where('is_featured', true)->latest()->limit($limit)->get();

        return $featured->isNotEmpty() ? $featured : $this->visible()->latest()->limit($limit)->get();
    }

    public function findVisible(string $slug): Template
    {
        return $this->visible()->where('slug', $slug)->firstOrFail();
    }

    /** @return Collection<int, Category> */
    public function categories(): Collection
    {
        return Category::withCount(['templates' => fn (Builder $q) => $q->where('is_visible', true)])
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);
    }

    /** @return Collection<int, Package> */
    public function packages(): Collection
    {
        return Package::where('is_visible', true)->orderBy('sort_order')->orderBy('price')->get();
    }

    /** @return Collection<int, Faq> */
    public function faqs(): Collection
    {
        return Faq::orderBy('sort_order')->orderBy('id')->get(['id', 'question', 'answer', 'sort_order']);
    }

    /** @return Builder<Template> */
    private function visible(): Builder
    {
        return Template::with('category:id,name,slug')->where('is_visible', true);
    }
}
