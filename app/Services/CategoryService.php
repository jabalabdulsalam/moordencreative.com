<?php

namespace App\Services;

use App\Data\CategoryData;
use App\Models\Category;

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
}
