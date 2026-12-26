<?php

use App\Models\Category;
use App\Models\Package;
use App\Models\Template;
use App\Models\Testimonial;
use Inertia\Testing\AssertableInertia as Assert;

test('service page shows its package and templates from its category', function () {
    Package::factory()->create(['slug' => 'bisnis', 'name' => 'Bisnis']);
    Package::factory()->create(['slug' => 'starter', 'name' => 'Starter']);
    Package::factory()->create(['slug' => 'pro', 'name' => 'Pro']);
    $import = Category::factory()->create(['slug' => 'produk-impor']);
    $industry = Category::factory()->create(['slug' => 'pipa-industri']);
    Template::factory()->for($import)->create(['name' => 'Impor A']);
    Template::factory()->for($industry)->create(['name' => 'Pipa A']);
    Template::factory()->create(['name' => 'Sekolah A']);

    $this->get(route('services.show', 'website-importir-industri'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/service')
            ->where('service.slug', 'website-importir-industri')
            ->where('meta.title', 'Jasa Pembuatan Website Importir dan Industri')
            ->where('packages.0.name', 'Bisnis')
            ->has('packages', 1)
            ->where('templates', fn ($t) => collect($t)->pluck('name')->sort()->values()->all() === ['Impor A', 'Pipa A'])
            ->has('categories', 3));
});

test('service page falls back to all templates when its category is empty', function () {
    Template::factory()->create(['name' => 'Sekolah A']);

    $this->get(route('services.show', 'website-importir-industri'))
        ->assertInertia(fn (Assert $page) => $page->where('templates.0.name', 'Sekolah A'));
});

test('custom system page has no template gallery', function () {
    Template::factory()->create();

    $this->get(route('services.show', 'sistem-custom'))
        ->assertInertia(fn (Assert $page) => $page->where('templates', null)->where('categories', []));
});

test('every service has the content its page layout expects', function () {
    foreach (config('layanan') as $slug => $service) {
        expect(count($service['stats']))->toBeIn([0, 3], $slug)
            ->and($service['problems'])->toHaveCount(4, $slug)
            ->and($service['features'])->toHaveCount(6, $slug)
            ->and($service['segments'])->toHaveCount(6, $slug)
            ->and($service['journey']['steps'])->toHaveCount(4, $slug)
            ->and($service['journey']['title'])->toContain($service['journey']['highlight']);
    }
});

test('unknown service returns 404', function () {
    $this->get('/layanan/tidak-ada')->assertNotFound();
});

test('service list is shared for the navigation menu', function () {
    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('services.0.slug', 'company-profile')
            ->where('services.0.title', 'Company Profile')
            ->missing('services.0.faqs'));
});

test('service page only shows testimonials that have a quote', function () {
    Testimonial::factory()->create(['business_name' => 'Ada Kutipan', 'quote' => 'Websitenya rapi.', 'has_consent' => true]);
    Testimonial::factory()->create(['business_name' => 'Tanpa Kutipan', 'quote' => null, 'has_consent' => true]);

    $this->get(route('services.show', 'company-profile'))
        ->assertInertia(fn (Assert $page) => $page->has('testimonials', 1)->where('testimonials.0.business_name', 'Ada Kutipan'));
});
