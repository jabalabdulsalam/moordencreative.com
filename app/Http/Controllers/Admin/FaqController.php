<?php

namespace App\Http\Controllers\Admin;

use App\Data\FaqData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FaqRequest;
use App\Models\Faq;
use App\Services\FaqService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class FaqController extends Controller
{
    public function __construct(private FaqService $faqs) {}

    public function store(FaqRequest $request): RedirectResponse
    {
        $this->faqs->create(FaqData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pertanyaan ditambahkan.']);

        return to_route('admin.settings.edit');
    }

    public function update(FaqRequest $request, Faq $faq): RedirectResponse
    {
        $this->faqs->update($faq, FaqData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pertanyaan diperbarui.']);

        return to_route('admin.settings.edit');
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $this->faqs->delete($faq);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pertanyaan dihapus.']);

        return to_route('admin.settings.edit');
    }
}
