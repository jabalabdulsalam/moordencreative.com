<?php

use App\Enums\OrderStatus;
use App\Mail\NewOrderMail;
use App\Models\Category;
use App\Models\Order;
use App\Models\Package;
use App\Models\Template;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

function orderPayload(array $overrides = []): array
{
    return [
        'name' => 'Budi Santoso',
        'whatsapp' => '0812-3456-7890',
        'email' => 'budi@example.com',
        'business_name' => 'CV Pipa Jaya',
        'category_id' => Category::factory()->create()->id,
        'template_id' => Template::factory()->create()->id,
        'business_profile' => 'Distributor pipa HDPE untuk proyek air bersih. Target: kontraktor.',
        'goals' => 'Supaya calon pembeli bisa melihat katalog dan menghubungi kami.',
        'pages' => ['Beranda', 'Produk', 'Kontak'],
        'consent' => '1',
        'website' => '',
        'started_at' => Crypt::encryptString((string) now()->subMinute()->timestamp),
        ...$overrides,
    ];
}

beforeEach(function () {
    Mail::fake();
    RateLimiter::clear('orders');
    config(['app.order_notification_email' => 'admin@moordencreative.com']);
});

test('order form prefills the chosen template and package', function () {
    $template = Template::factory()->create(['slug' => 'lawfirm-01']);
    $package = Package::factory()->create(['slug' => 'dasar']);

    $this->get('/pesan?template=lawfirm-01&paket=dasar')->assertInertia(fn (Assert $page) => $page
        ->where('defaults.template_id', $template->id)
        ->where('defaults.category_id', $template->category_id)
        ->where('defaults.package_id', $package->id)
        ->has('startedAt')
    );
});

test('a valid order is saved, numbered and emailed to the admin', function () {
    $this->travelTo(now()->setDate(2026, 12, 22));

    $response = $this->post('/pesan', orderPayload());

    $order = Order::sole();
    expect($order->number)->toBe(sprintf('MC-261222-%04d', $order->id))
        ->and($order->status)->toBe(OrderStatus::Baru)
        ->and($order->whatsapp)->toBe('6281234567890')
        ->and($order->pages)->toBe(['Beranda', 'Produk', 'Kontak'])
        ->and($order->consented_at)->not->toBeNull();

    $response->assertRedirectContains("/pesan/{$order->number}/terkirim");
    Mail::assertSent(NewOrderMail::class, fn (NewOrderMail $mail) => $mail->hasTo('admin@moordencreative.com') && $mail->order->is($order));
});

test('thank you page shows the order number only with a valid signature', function () {
    $location = $this->post('/pesan', orderPayload())->headers->get('Location');
    $order = Order::sole();

    $this->get($location)->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('public/order-sent')
        ->where('number', $order->number)
    );
    $this->get("/pesan/{$order->number}/terkirim")->assertForbidden();
});

test('invalid input is rejected without saving', function (array $overrides, string $field) {
    $overrides = array_map(fn ($value) => $value instanceof Closure ? $value() : $value, $overrides);
    $this->post('/pesan', orderPayload($overrides))->assertSessionHasErrors($field);

    expect(Order::count())->toBe(0);
    Mail::assertNothingSent();
})->with([
    'missing name' => [['name' => ''], 'name'],
    'bad email' => [['email' => 'bukan-email'], 'email'],
    'bad whatsapp' => [['whatsapp' => '12345'], 'whatsapp'],
    'no pages' => [['pages' => []], 'pages'],
    'unknown page option' => [['pages' => ['<script>']], 'pages.0'],
    'no consent' => [['consent' => ''], 'consent'],
    'hidden template' => [['template_id' => fn () => Template::factory()->hidden()->create()->id], 'template_id'],
    'materials not a url' => [['materials_url' => 'drive saya'], 'materials_url'],
]);

test('bots filling the honeypot are rejected', function () {
    $this->post('/pesan', orderPayload(['website' => 'http://spam.example']))->assertSessionHasErrors('form');

    expect(Order::count())->toBe(0);
});

test('forms submitted too fast or with a forged timestamp are rejected', function (string $startedAt) {
    $this->post('/pesan', orderPayload(['started_at' => $startedAt]))->assertSessionHasErrors('form');

    expect(Order::count())->toBe(0);
})->with([
    'too fast' => fn () => Crypt::encryptString((string) now()->timestamp),
    'forged' => fn () => (string) now()->subHour()->timestamp,
    'expired' => fn () => Crypt::encryptString((string) now()->subHours(3)->timestamp),
]);

test('repeated submissions are rate limited', function () {
    foreach (range(1, 3) as $i) {
        $this->post('/pesan', orderPayload())->assertSessionHasNoErrors();
    }

    $this->post('/pesan', orderPayload())->assertSessionHasErrors('form');
    expect(Order::count())->toBe(3);
});

test('the order is kept even if the notification email fails', function () {
    Mail::shouldReceive('to')->andThrow(new RuntimeException('SMTP mati'));

    $this->post('/pesan', orderPayload())->assertRedirect();

    expect(Order::count())->toBe(1);
});
