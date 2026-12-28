<?php

use App\Models\Portfolio;
use App\Models\Testimonial;
use App\Models\User;
use Database\Seeders\PortfolioSeeder;
use Database\Seeders\TestimonialSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

test('admin can add a portfolio website with industry, description, and screenshot', function () {
    $this->post(route('admin.portfolios.store'), [
        'name' => 'CV Pipa Jaya',
        'website_url' => 'https://pipajaya.com',
        'industry' => 'pipa-hdpe',
        'description' => 'Katalog pipa dengan halaman legalitas.',
        'has_consent' => '1',
        'is_visible' => '1',
        'screenshot' => UploadedFile::fake()->image('site.jpg', 1200, 750),
    ])->assertSessionHasNoErrors()->assertRedirect(route('admin.portfolios.index'));

    $portfolio = Portfolio::sole();
    expect($portfolio)->industry->toBe('pipa-hdpe')->description->toBe('Katalog pipa dengan halaman legalitas.');
    Storage::disk('public')->assertExists($portfolio->screenshot_path);
});

test('replacing or deleting a portfolio removes the old screenshot', function () {
    $this->post(route('admin.portfolios.store'), [
        'name' => 'A', 'website_url' => 'https://a.com', 'screenshot' => UploadedFile::fake()->image('a.jpg'),
    ]);
    $portfolio = Portfolio::sole();
    $first = $portfolio->screenshot_path;

    $this->put(route('admin.portfolios.update', $portfolio), [
        'name' => 'A', 'website_url' => 'https://a.com', 'screenshot' => UploadedFile::fake()->image('b.jpg'),
    ])->assertSessionHasNoErrors();
    Storage::disk('public')->assertMissing($first);

    $second = $portfolio->refresh()->screenshot_path;
    $this->delete(route('admin.portfolios.destroy', $portfolio));
    Storage::disk('public')->assertMissing($second);
    expect(Portfolio::count())->toBe(0);
});

test('a portfolio website cannot be shown without consent', function () {
    $this->post(route('admin.portfolios.store'), [
        'name' => 'A', 'website_url' => 'https://a.com', 'is_visible' => '1',
    ])->assertSessionHasErrors('has_consent');
});

test('portfolio industry must be a known industry', function () {
    $this->post(route('admin.portfolios.store'), [
        'name' => 'A', 'website_url' => 'https://a.com', 'industry' => 'bidang-palsu',
    ])->assertSessionHasErrors('industry');
});

test('public portfolio lists only visible consented websites', function () {
    Portfolio::factory()->create(['name' => 'Tampil', 'industry' => 'lsm', 'description' => 'Profil yayasan.']);
    Portfolio::factory()->create(['name' => 'Tanpa Izin', 'has_consent' => false]);
    Portfolio::factory()->create(['name' => 'Disembunyikan', 'is_visible' => false]);

    $this->get('/portofolio')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/portfolio')
        ->where('industries.lsm.name', 'LSM')
        ->where('items', fn ($items) => collect($items)->pluck('name')->all() === ['Tampil'])
        ->where('items.0.description', 'Profil yayasan.'));
});

test('portfolio seeder fills every website with its screenshot and can run twice', function () {
    $this->seed(PortfolioSeeder::class);
    $this->seed(PortfolioSeeder::class);

    expect(Portfolio::count())->toBe(21)
        ->and(Portfolio::whereNull('screenshot_path')->count())->toBe(0);
    Storage::disk('public')->assertExists(Portfolio::pluck('screenshot_path')->all());
});

test('testimonial seeder adds one testimonial per portfolio website with its own screenshot copy', function () {
    $this->seed(PortfolioSeeder::class);
    $this->seed(TestimonialSeeder::class);
    $this->seed(TestimonialSeeder::class);

    expect(Testimonial::count())->toBe(21);
    $testimonial = Testimonial::firstWhere('website_url', 'https://aramcocargo.com');
    expect($testimonial->business_name)->toBe('Aramco Cargo')
        ->and($testimonial->screenshot_path)->not->toBe(Portfolio::firstWhere('website_url', 'https://aramcocargo.com')->screenshot_path);
    Storage::disk('public')->assertExists($testimonial->screenshot_path);
});
