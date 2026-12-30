<?php

namespace App\Http\Controllers;

use App\Models\Package;
use App\Models\Template;
use App\Models\Testimonial;
use App\Services\CatalogService;
use App\Services\TestimonialService;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function show(string $slug, CatalogService $catalog, TestimonialService $testimonials): Response
    {
        /** @var array<string, mixed>|null $service */
        $service = config("layanan.{$slug}");
        abort_if(! is_array($service), 404);

        $templates = null;
        if ($service['category'] !== false) {
            $matching = collect((array) $service['category'])->flatMap(fn (string $slug) => $catalog->templates($slug));
            $templates = ($matching->isEmpty() ? $catalog->templates() : $matching)
                ->take(4)->values()->map(fn (Template $t) => $t->card());
        }

        return Inertia::render('public/service', [
            'meta' => $service['meta'],
            'service' => ['slug' => $slug, ...$service],
            'packages' => $catalog->packages()->filter(fn (Package $p) => $p->slug === $service['package'])->values(),
            'templates' => $templates,
            'heroPreview' => isset($service['hero']) ? $catalog->templates()->firstWhere('slug', $service['hero'])?->previewUrl() : null,
            'categorySlug' => is_string($service['category']) ? $service['category'] : null,
            'categories' => $templates === null ? [] : $catalog->categories()->where('templates_count', '>', 0)->values(),
            'testimonials' => $testimonials->published()->shuffle()->take(3)->values()->map(fn (Testimonial $t) => $t->card()),
        ]);
    }
}
