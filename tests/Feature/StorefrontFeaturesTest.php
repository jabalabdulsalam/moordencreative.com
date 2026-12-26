<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\Package;
use App\Models\Setting;
use App\Models\Template;
use App\Models\User;
use GuzzleHttp\Psr7\Response;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

test('domain check reports available, taken and unknown domains', function () {
    Http::fake([
        'rdap.org/domain/tokoku-baru.com' => Http::response([], 404),
        'rdap.org/domain/google.com' => Http::response(['ldhName' => 'GOOGLE.COM'], 200),
        'rdap.org/domain/lambat.id' => Http::response([], 503),
    ]);

    $this->getJson('/cek-domain?domain=TokoKu-Baru.com')->assertOk()->assertJson(['domain' => 'tokoku-baru.com', 'status' => 'available']);
    $this->getJson('/cek-domain?domain=https://www.google.com/')->assertOk()->assertJson(['domain' => 'google.com', 'status' => 'taken']);
    $this->getJson('/cek-domain?domain=lambat.id')->assertOk()->assertJson(['status' => 'unknown']);
});

test('a registry 404 raised as an exception still means available', function () {
    Http::fake(['rdap.org/*' => fn () => throw new RequestException(new Illuminate\Http\Client\Response(new Response(404)))]);

    $this->getJson('/cek-domain?domain=belum-ada-2026.com')->assertJson(['status' => 'available']);
});

test('domain check rejects invalid names and unsupported extensions without calling the registry', function (string $domain) {
    Http::fake();

    $this->getJson('/cek-domain?domain='.urlencode($domain))->assertUnprocessable();

    Http::assertNothingSent();
})->with(['bukan domain', 'tokoku', 'tokoku.xyz', str_repeat('a', 70).'.com', '-awal.com']);

test('domain check is rate limited', function () {
    Http::fake(['rdap.org/*' => Http::response([], 404)]);

    foreach (range(1, 20) as $i) {
        $this->getJson("/cek-domain?domain=toko{$i}.com")->assertOk();
    }

    $this->getJson('/cek-domain?domain=toko21.com')->assertTooManyRequests();
});

test('ticker shares the promo text and anonymous real order activity', function () {
    Setting::create(['key' => 'promo_text', 'value' => 'Diskon 10% sampai akhir bulan']);
    $sekolah = Category::factory()->create(['name' => 'Sekolah']);
    Order::factory()->create(['category_id' => $sekolah->id, 'name' => 'Budi Rahasia', 'created_at' => now()->subHours(2)]);
    Order::factory()->create(['created_at' => now()->subDays(20)]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('ticker.promo', 'Diskon 10% sampai akhir bulan')
        ->has('ticker.activity', 1)
        ->where('ticker.activity.0.category', 'Sekolah')
        ->missing('ticker.activity.0.name')
    );
});

test('home lists every visible template with category counts for the filter tabs', function () {
    $law = Category::factory()->create(['name' => 'Law Firm', 'slug' => 'law-firm']);
    Template::factory()->count(2)->for($law)->create();
    Template::factory()->hidden()->for($law)->create();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->has('templates', 2)
        ->where('categories', fn ($c) => collect($c)->firstWhere('slug', 'law-firm')['templates_count'] === 2)
    );
});

test('a package can be marked popular', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());

    $this->post(route('admin.packages.store'), [
        'name' => 'Bisnis', 'slug' => 'bisnis', 'price' => 3000000, 'features' => "A\nB",
        'duration' => '14 hari', 'revisions' => 3, 'is_visible' => '1', 'is_popular' => '1',
    ])->assertSessionHasNoErrors();

    expect(Package::sole()->is_popular)->toBeTrue();
});

test('the domain from the checker is carried into the order form', function () {
    $this->get('/pesan?domain=tokoku.com')->assertInertia(fn (Assert $page) => $page->where('defaults.domain', 'tokoku.com'));
});

test('legal and contact pages are public', function () {
    $this->get('/kebijakan')->assertOk()->assertInertia(fn (Assert $page) => $page->component('public/legal'));
    $this->get('/kontak')->assertOk()->assertInertia(fn (Assert $page) => $page->component('public/contact'));
});
