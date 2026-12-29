<?php

namespace App\Services;

use App\Data\CategoryData;
use App\Models\Category;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    public function create(CategoryData $data): Category
    {
        return Category::create(['name' => $data->name, 'slug' => $data->slug]);
    }

    public function update(Category $category, CategoryData $data): Category
    {
        $category->update(['name' => $data->name, 'slug' => $data->slug]);

        return $category;
    }

    public function delete(Category $category): void
    {
        $used = $category->templates()->count();

        if ($used > 0) {
            throw ValidationException::withMessages([
                'category' => "Kategori masih dipakai {$used} template. Pindahkan template dulu.",
            ]);
        }

        $category->delete();
    }
}
