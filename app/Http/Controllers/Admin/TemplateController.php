<?php

namespace App\Http\Controllers\Admin;

use App\Data\TemplateData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TemplateRequest;
use App\Models\Category;
use App\Models\Template;
use App\Services\TemplateService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TemplateController extends Controller
{
    public function __construct(private TemplateService $templates) {}

    public function index(): Response
    {
        return Inertia::render('admin/templates/index', [
            'templates' => Template::with('category:id,name')->latest()->get()->map(fn (Template $t) => [
                'id' => $t->id,
                'name' => $t->name,
                'slug' => $t->slug,
                'category' => $t->category->name,
                'is_visible' => $t->is_visible,
                'is_featured' => $t->is_featured,
                'preview_url' => $t->previewUrl(),
                'demo_url' => $t->demoUrl(),
            ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/templates/form', [
            'template' => null,
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(TemplateRequest $request): RedirectResponse
    {
        $this->templates->create(TemplateData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Template ditambahkan.']);

        return to_route('admin.templates.index');
    }

    public function edit(Template $template): Response
    {
        return Inertia::render('admin/templates/form', [
            'template' => $template->only('id', 'category_id', 'name', 'slug', 'description', 'is_visible', 'is_featured') + ['preview_url' => $template->previewUrl()],
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(TemplateRequest $request, Template $template): RedirectResponse
    {
        $this->templates->update($template, TemplateData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Template diperbarui.']);

        return to_route('admin.templates.index');
    }

    public function destroy(Template $template): RedirectResponse
    {
        $this->templates->delete($template);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Template dihapus.']);

        return to_route('admin.templates.index');
    }
}
