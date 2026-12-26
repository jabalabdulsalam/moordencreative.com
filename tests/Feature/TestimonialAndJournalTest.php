<?php

use App\Models\Article;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
});

function admin(): void
{
    test()->actingAs(User::factory()->withTwoFactor()->create());
}

test('admin can add a testimonial with photo and website screenshot', function () {
    admin();

    $this->post(route('admin.testimonials.store'), [
        'client_name' => 'Budi Santoso',
        'business_name' => 'CV Pipa Jaya',
        'website_url' => 'https://pipajaya.com',
        'quote' => 'Websitenya rapi dan pesanan mulai masuk lewat WhatsApp.',
        'rating' => 5,
        'has_consent' => '1',
        'is_visible' => '1',
        'photo' => UploadedFile::fake()->image('budi.jpg', 200, 200),
        'screenshot' => UploadedFile::fake()->image('site.jpg', 1200, 750),
    ])->assertSessionHasNoErrors();

    $testimonial = Testimonial::sole();
    Storage::disk('public')->assertExists([$testimonial->photo_path, $testimonial->screenshot_path]);
});

test('a testimonial cannot be shown without the client\'s consent', function () {
    admin();

    $this->post(route('admin.testimonials.store'), [
        'client_name' => 'Budi', 'website_url' => 'https://pipajaya.com', 'quote' => 'Bagus.', 'is_visible' => '1',
    ])->assertSessionHasErrors('has_consent');
});

test('home shows only visible consented testimonials and the latest published articles', function () {
    Testimonial::factory()->create(['client_name' => 'Tampil']);
    Testimonial::factory()->create(['client_name' => 'Disembunyikan', 'is_visible' => false]);
    Article::factory()->count(4)->create();
    Article::factory()->create(['title' => 'Draf', 'published_at' => null]);
    Article::factory()->create(['title' => 'Terjadwal', 'published_at' => now()->addDay()]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('testimonials', fn ($t) => collect($t)->pluck('client_name')->all() === ['Tampil'])
        ->has('articles', 3)
        ->where('articles', fn ($a) => ! collect($a)->pluck('title')->intersect(['Draf', 'Terjadwal'])->count())
    );
});

test('portfolio entries without a quote stay off the home testimonials', function () {
    Testimonial::factory()->create(['client_name' => 'Tanpa Kutipan', 'quote' => null]);
    Testimonial::factory()->create(['client_name' => 'Dengan Kutipan']);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('testimonials', fn ($t) => collect($t)->pluck('client_name')->all() === ['Dengan Kutipan'])
    );
    $this->get(route('portfolio'))->assertInertia(fn (Assert $page) => $page->has('items', 2));
});

test('journal lists published articles and hides drafts', function () {
    $published = Article::factory()->create(['slug' => 'cara-memilih-domain']);
    Article::factory()->create(['slug' => 'draf', 'published_at' => null]);

    $this->get('/jurnal')->assertOk()->assertInertia(fn (Assert $page) => $page->component('public/journal')->has('articles.data', 1));
    $this->get('/jurnal/cara-memilih-domain')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/article')
        ->where('article.title', $published->title)
        ->where('meta.title', $published->title)
    );
    $this->get('/jurnal/draf')->assertNotFound();
});

test('admin can write and publish an article', function () {
    admin();

    $this->post(route('admin.articles.store'), [
        'title' => 'Cara Memilih Nama Domain',
        'slug' => 'cara-memilih-nama-domain',
        'category' => 'Panduan',
        'excerpt' => 'Panduan singkat memilih domain untuk usaha.',
        'body' => "Paragraf pertama.\n\n## Subjudul\n\nParagraf kedua.",
        'published_at' => now()->toDateString(),
        'cover' => UploadedFile::fake()->image('cover.jpg', 1200, 630),
    ])->assertSessionHasNoErrors();

    expect(Article::sole()->isPublished())->toBeTrue();
});

test('sitemap includes published articles only', function () {
    Article::factory()->create(['slug' => 'terbit']);
    Article::factory()->create(['slug' => 'belum', 'published_at' => null]);

    $this->get('/sitemap.xml')->assertSee('/jurnal/terbit', false)->assertDontSee('/jurnal/belum', false);
});

test('portfolio shows websites of consenting clients only', function () {
    Testimonial::factory()->create(['client_name' => 'Klien Izin']);
    Testimonial::factory()->create(['client_name' => 'Tanpa Izin', 'has_consent' => false]);

    $this->get('/portofolio')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/portfolio')
        ->where('items', fn ($items) => collect($items)->pluck('client_name')->all() === ['Klien Izin'])
    );
});

test('admin can tag a portfolio website with an industry and description', function () {
    admin();

    $this->post(route('admin.testimonials.store'), [
        'client_name' => 'Budi Santoso',
        'website_url' => 'https://pipajaya.com',
        'quote' => 'Websitenya rapi.',
        'industry' => 'pipa-hdpe',
        'description' => 'Katalog pipa impor dengan halaman legalitas.',
    ])->assertSessionHasNoErrors();

    expect(Testimonial::sole())
        ->industry->toBe('pipa-hdpe')
        ->description->toBe('Katalog pipa impor dengan halaman legalitas.');
});

test('portfolio industry must be a known industry', function () {
    admin();

    $this->post(route('admin.testimonials.store'), [
        'client_name' => 'Budi',
        'website_url' => 'https://pipajaya.com',
        'quote' => 'Rapi.',
        'industry' => 'bidang-palsu',
    ])->assertSessionHasErrors('industry');
});

test('portfolio items carry their industry and description', function () {
    Testimonial::factory()->create(['industry' => 'lsm', 'description' => 'Profil yayasan.']);

    $this->get('/portofolio')->assertInertia(fn (Assert $page) => $page
        ->where('industries.lsm.name', 'LSM')
        ->where('items.0.industry', 'lsm')
        ->where('items.0.description', 'Profil yayasan.'));
});

test('journal can be filtered by category', function () {
    Article::factory()->create(['category' => 'Tutorial', 'title' => 'Cara Kirim Materi']);
    Article::factory()->create(['category' => 'Panduan', 'title' => 'Bahan Website']);

    $this->get('/jurnal?kategori=Tutorial')->assertInertia(fn (Assert $page) => $page
        ->where('activeCategory', 'Tutorial')
        ->where('articles.data', fn ($a) => collect($a)->pluck('title')->all() === ['Cara Kirim Materi'])
        ->where('categories', ['Panduan', 'Tutorial'])
    );
});
