<?php

namespace App\Http\Controllers\Admin;

use App\Data\TestimonialData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TestimonialRequest;
use App\Models\Testimonial;
use App\Services\TestimonialService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    public function __construct(private TestimonialService $testimonials) {}

    public function index(): Response
    {
        return Inertia::render('admin/testimonials/index', [
            'testimonials' => Testimonial::orderBy('sort_order')->latest('id')->get()
                ->map(fn (Testimonial $t) => [...$t->card(), 'has_consent' => $t->has_consent, 'is_visible' => $t->is_visible]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/testimonials/form', ['testimonial' => null, 'industries' => config('portofolio.industries')]);
    }

    public function store(TestimonialRequest $request): RedirectResponse
    {
        $this->testimonials->create(TestimonialData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Testimoni ditambahkan.']);

        return to_route('admin.testimonials.index');
    }

    public function edit(Testimonial $testimonial): Response
    {
        return Inertia::render('admin/testimonials/form', [
            'testimonial' => [...$testimonial->card(), 'has_consent' => $testimonial->has_consent, 'is_visible' => $testimonial->is_visible, 'sort_order' => $testimonial->sort_order],
            'industries' => config('portofolio.industries'),
        ]);
    }

    public function update(TestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $this->testimonials->update($testimonial, TestimonialData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Testimoni diperbarui.']);

        return to_route('admin.testimonials.index');
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $this->testimonials->delete($testimonial);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Testimoni dihapus.']);

        return to_route('admin.testimonials.index');
    }
}
