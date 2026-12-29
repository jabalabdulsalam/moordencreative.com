<?php

namespace App\Http\Controllers\Admin;

use App\Data\CategoryData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Models\Category;
use App\Services\CategoryService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function __construct(private CategoryService $categories) {}

    public function index(): Response
    {
        return Inertia::render('admin/categories/index', [
            'categories' => Category::withCount('templates')->orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(CategoryRequest $request): RedirectResponse
    {
        $this->categories->create(CategoryData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori ditambahkan.']);

        return to_route('admin.categories.index');
    }

    public function update(CategoryRequest $request, Category $category): RedirectResponse
    {
        $this->categories->update($category, CategoryData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori diperbarui.']);

        return to_route('admin.categories.index');
    }

    public function destroy(Category $category): RedirectResponse
    {
        $this->categories->delete($category);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori dihapus.']);

        return to_route('admin.categories.index');
    }
}
