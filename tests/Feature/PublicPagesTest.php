<?php

use App\Models\Article;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Package;
use App\Models\Template;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

test('pages expose title and description in the html source', function (string $url, string $title) {
    $html = $this->get($url)->assertOk()->getContent();

    expect($html)->toMatch('/<title[^>]*>'.preg_quote($title, '/').'<\/title>/')
        ->and($html)->toMatch('/<meta name="description"[^>]*content="[^"]{30,}"/');
})->with([
    ['/templates', 'Katalog Template | Desain Website Siap Pakai untuk Usaha'],
    ['/paket', 'Paket Harga | Biaya Jasa Pembuatan Website Terjangkau'],
    ['/faq', 'FAQ | Pertanyaan Seputar Jasa Pembuatan Website'],
]);

test('home title already containing the site name gets no suffix', function () {
    $html = $this->get('/')->assertOk()->getContent();

    expect($html)->toMatch('/<title[^>]*>Moorden Creative \| Bikin Website Profesional, Terpercaya, dan Terjangkau\.<\/title>/')
        ->toContain('<meta property="og:title" content="Moorden Creative | Bikin Website Profesional, Terpercaya, dan Terjangkau.">');
});

test('home shows featured visible templates and visible packages', function () {
    Template::factory()->create(['name' => 'Unggul', 'is_featured' => true]);
    Template::factory()->hidden()->create(['name' => 'Tersembunyi', 'is_featured' => true]);
    Package::factory()->create(['name' => 'Dasar']);
    Package::factory()->create(['name' => 'Diam', 'is_visible' => false]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->component('public/home')
        ->where('templates', fn ($t) => collect($t)->pluck('name')->all() === ['Unggul'])
        ->where('packages', fn ($p) => collect($p)->pluck('name')->all() === ['Dasar'])
    );
});

test('catalog category filter only shows templates of that category', function () {
    $lawFirm = Category::factory()->create(['slug' => 'law-firm']);
    Template::factory()->for($lawFirm)->create(['name' => 'Hukum A']);
    Template::factory()->hidden()->for($lawFirm)->create(['name' => 'Hukum Tersembunyi']);
    Template::factory()->create(['name' => 'Sekolah A']);

    $this->get('/templates?kategori=law-firm')->assertInertia(fn (Assert $page) => $page
        ->component('public/catalog')
        ->where('activeCategory', 'law-firm')
        ->where('templates.data', fn ($t) => collect($t)->pluck('name')->all() === ['Hukum A'])
    );

    $this->get('/templates')->assertInertia(fn (Assert $page) => $page->has('templates.data', 2));
});

test('catalog shows 12 templates per page', function () {
    Template::factory()->count(13)->create();

    $this->get('/templates')->assertInertia(fn (Assert $page) => $page
        ->has('templates.data', 12)
        ->where('templates.last_page', 2)
    );
    $this->get('/templates?page=2')->assertInertia(fn (Assert $page) => $page->has('templates.data', 1));
});

test('catalog query count does not grow with templates', function () {
    $queries = function () {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get('/templates')->assertOk();

        return count(DB::getQueryLog());
    };

    Template::factory()->create();
    $queries(); // isi cache settings & ticker dulu
    $withOne = $queries();
    Template::factory()->count(11)->create();

    expect($queries())->toBe($withOne);
});

test('demo page shows visible templates only', function () {
    $template = Template::factory()->create(['slug' => 'lawfirm-01', 'demo_path' => 'demos/x']);
    Template::factory()->hidden()->create(['slug' => 'rahasia']);

    $this->get('/templates/lawfirm-01')->assertInertia(fn (Assert $page) => $page
        ->component('public/demo')
        ->where('template.slug', 'lawfirm-01')
        ->where('template.demo_url', route('demo.show', ['lawfirm-01', 'index.html']))
        ->where('meta.title', "Demo {$template->name} | Template Website {$template->category->name}")
    );
    $this->get('/templates/rahasia')->assertNotFound();
});

test('order buttons open the order form with the choice prefilled', function () {
    Template::factory()->create(['slug' => 'lawfirm-01']);
    Package::factory()->create(['slug' => 'dasar']);

    $this->get('/pesan?template=lawfirm-01&paket=dasar')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/order')
        ->where('defaults.template_id', Template::where('slug', 'lawfirm-01')->value('id'))
        ->where('defaults.package_id', Package::where('slug', 'dasar')->value('id'))
    );
});

test('faq page lists questions in order', function () {
    Faq::create(['question' => 'Kedua?', 'answer' => 'B', 'sort_order' => 2]);
    Faq::create(['question' => 'Pertama?', 'answer' => 'A', 'sort_order' => 1]);

    $this->get('/faq')->assertInertia(fn (Assert $page) => $page
        ->where('faqs', fn ($f) => collect($f)->pluck('question')->all() === ['Pertama?', 'Kedua?'])
    );
});

test('public pages expose open graph tags and organization schema in the html source', function () {
    $html = $this->get('/paket')->assertOk()->getContent();

    expect($html)->toContain('<meta property="og:title" content="Paket Harga | Biaya Jasa Pembuatan Website Terjangkau">')
        ->toContain('<meta property="og:image" content="'.asset('og-image.png').'">')
        ->toContain('<link rel="canonical" href="'.route('packages').'">')
        ->toContain('"@type":"ProfessionalService"')
        ->toContain('"telephone":"+'.config('app.contact.whatsapp').'"');
});

test('article and faq pages expose their structured data', function () {
    Article::factory()->create(['slug' => 'cara-memilih-domain', 'title' => 'Cara </script> memilih domain']);
    Faq::create(['question' => 'Berapa lama pengerjaan?', 'answer' => 'Sekitar tujuh hari kerja.', 'sort_order' => 1]);

    expect($this->get('/jurnal/cara-memilih-domain')->getContent())
        ->toContain('<meta property="og:type" content="article">')
        ->toContain('"@type":"Article"')
        ->not->toContain('Cara </script>');

    expect($this->get('/faq')->getContent())
        ->toContain('"@type":"FAQPage"')
        ->toContain('Berapa lama pengerjaan?');
});

test('llms.txt lists services and key pages as plain text', function () {
    $this->get('/llms.txt')
        ->assertOk()
        ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
        ->assertSee(route('services.show', array_key_first(config('layanan'))), false)
        ->assertSee(route('packages'), false);
});

test('sitemap lists public pages and visible demos only', function () {
    Template::factory()->create(['slug' => 'tampil-01']);
    Template::factory()->hidden()->create(['slug' => 'sembunyi-01']);

    $this->get('/sitemap.xml')
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml')
        ->assertSee(route('catalog.show', 'tampil-01'), false)
        ->assertSee(route('packages'), false)
        ->assertDontSee('sembunyi-01');
});

test('pages always render in light mode, even with an old dark preference cookie', function () {
    $html = $this->withUnencryptedCookie('appearance', 'dark')->get('/')->getContent();

    expect($html)->toContain('<html lang="id" style="color-scheme: light">')
        ->not->toContain('classList.add(\'dark\')');
});

test('demo routes stay on their own subdomain', function () {
    expect(app('router')->getRoutes()->getByName('demo.show')->getDomain())->toStartWith('demo.');
});

test('requests forwarded by the https proxy are treated as secure', function () {
    $this->withHeaders(['X-Forwarded-Proto' => 'https'])->get('/')->assertOk();

    expect(request()->isSecure())->toBeTrue();
});
