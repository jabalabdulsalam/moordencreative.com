<?php

use App\Enums\OrderStatus;
use App\Models\Client;
use App\Models\Order;
use App\Models\Package;
use App\Models\User;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

function orderUpdate(Order $order, array $data): TestResponse
{
    return test()->put(route('admin.orders.update', $order), [
        'status' => $order->status->value,
        'agreed_price' => $order->agreed_price,
        'down_payment' => $order->down_payment,
        'down_payment_paid_at' => $order->down_payment_paid_at?->toDateString(),
        'final_payment' => $order->final_payment,
        'final_payment_paid_at' => $order->final_payment_paid_at?->toDateString(),
        'internal_notes' => $order->internal_notes,
        ...$data,
    ]);
}

test('remaining balance and payment status follow the recorded payments', function (?int $agreed, ?int $dp, ?int $final, ?int $remaining, string $status) {
    $order = Order::factory()->make(['agreed_price' => $agreed, 'down_payment' => $dp, 'final_payment' => $final]);

    expect($order->remainingBalance())->toBe($remaining)
        ->and($order->paymentStatus())->toBe($status);
})->with([
    'harga belum disepakati' => [null, null, null, null, 'belum disepakati'],
    'belum bayar' => [3_000_000, null, null, 3_000_000, 'belum bayar'],
    'uang muka' => [3_000_000, 1_000_000, null, 2_000_000, 'uang muka'],
    'lunas' => [3_000_000, 1_000_000, 2_000_000, 0, 'lunas'],
    'lunas tanpa uang muka' => [2_500_000, null, 2_500_000, 0, 'lunas'],
]);

test('an order can be run from new to done', function () {
    $order = Order::factory()->create();

    orderUpdate($order, ['status' => 'dibahas', 'internal_notes' => 'Minta 5 halaman.'])->assertSessionHasNoErrors();
    orderUpdate($order->refresh(), ['status' => 'deal', 'agreed_price' => 3_000_000])->assertSessionHasNoErrors();
    orderUpdate($order->refresh(), ['status' => 'dikerjakan', 'down_payment' => 1_500_000, 'down_payment_paid_at' => '2026-12-23'])->assertSessionHasNoErrors();
    orderUpdate($order->refresh(), ['status' => 'selesai', 'final_payment' => 1_500_000, 'final_payment_paid_at' => '2027-01-05'])->assertSessionHasNoErrors();

    $order->refresh();
    expect($order->status)->toBe(OrderStatus::Selesai)
        ->and($order->internal_notes)->toBe('Minta 5 halaman.')
        ->and($order->remainingBalance())->toBe(0)
        ->and($order->paymentStatus())->toBe('lunas');
});

test('payments cannot exceed the agreed price or be recorded without one', function (array $data, string $field) {
    $order = Order::factory()->create();

    orderUpdate($order, $data)->assertSessionHasErrors($field);
})->with([
    'melebihi harga' => [['agreed_price' => 1_000_000, 'down_payment' => 600_000, 'final_payment' => 600_000], 'final_payment'],
    'tanpa harga' => [['down_payment' => 500_000], 'agreed_price'],
    'deal tanpa harga' => [['status' => 'deal'], 'agreed_price'],
    'dikerjakan tanpa harga' => [['status' => 'dikerjakan'], 'agreed_price'],
    'selesai tanpa harga' => [['status' => 'selesai'], 'agreed_price'],
    'status tidak dikenal' => [['status' => 'hilang'], 'status'],
]);

test('an order without a price can still be discussed or cancelled', function (string $status) {
    orderUpdate(Order::factory()->create(), ['status' => $status])->assertSessionHasNoErrors();
})->with(['dibahas', 'batal']);

test('orders can be searched and filtered by status', function () {
    Order::factory()->create(['business_name' => 'CV Pipa Jaya', 'status' => 'baru']);
    Order::factory()->create(['business_name' => 'Firma Hukum Adil', 'status' => 'deal']);
    Order::factory()->create(['business_name' => 'Pipa Sentosa', 'status' => 'deal']);

    $this->get(route('admin.orders.index', ['q' => 'pipa', 'status' => 'deal']))->assertInertia(fn (Assert $page) => $page
        ->component('admin/orders/index')
        ->where('orders.data', fn ($rows) => collect($rows)->pluck('business_name')->all() === ['Pipa Sentosa'])
        ->where('counts.deal', 2)
        ->where('counts.baru', 1)
    );
});

test('order detail is shown to the admin', function () {
    $order = Order::factory()->create(['agreed_price' => 2_000_000, 'down_payment' => 500_000]);

    $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $page) => $page
        ->component('admin/orders/show')
        ->where('order.number', $order->number)
        ->where('order.remaining_balance', 1_500_000)
        ->where('order.payment_status', 'uang muka')
    );
});

test('dashboard summarises orders per status and lists the latest', function () {
    Order::factory()->count(2)->create(['status' => 'baru']);
    Order::factory()->create(['status' => 'selesai']);

    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->where('counts.baru', 2)
        ->where('counts.selesai', 1)
        ->where('counts.batal', 0)
        ->has('latest', 3)
    );
});

test('an invoice shows the agreed price and remaining balance', function () {
    $package = Package::factory()->create(['name' => 'Pro', 'features' => ['5 halaman', 'Domain .com'], 'revisions' => 3]);
    $order = Order::factory()->create(['package_id' => $package->id, 'agreed_price' => 3_000_000, 'down_payment' => 1_000_000, 'down_payment_paid_at' => '2026-12-23']);

    $this->get(route('admin.orders.invoice', $order))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/invoice')
            ->where('order.number', $order->number)
            ->where('order.agreed_price', 3_000_000)
            ->where('order.package.name', 'Pro')
            ->where('order.package.features', ['5 halaman', 'Domain .com'])
            ->where('order.package.revisions', 3)
            ->where('order.remaining_balance', 2_000_000)
            ->where('order.payment_status', 'uang muka')
            ->has('contact.address')
            ->where('website', parse_url(config('app.url'), PHP_URL_HOST)));
});

test('an invoice needs an agreed price', function () {
    $this->get(route('admin.orders.invoice', Order::factory()->create(['agreed_price' => null])))->assertNotFound();
});

test('guests cannot open an invoice', function () {
    auth()->logout();

    $this->get(route('admin.orders.invoice', Order::factory()->create(['agreed_price' => 1_000_000])))->assertRedirect(route('login'));
});

test('dashboard sums outstanding balance and money received this month', function () {
    $this->travelTo('2026-12-26');
    Order::factory()->create(['status' => 'dikerjakan', 'agreed_price' => 3_000_000, 'down_payment' => 1_000_000, 'down_payment_paid_at' => '2026-12-05']);
    Order::factory()->create(['status' => 'selesai', 'agreed_price' => 2_000_000, 'down_payment' => 1_000_000, 'down_payment_paid_at' => '2026-11-20', 'final_payment' => 1_000_000, 'final_payment_paid_at' => '2026-12-10']);
    Order::factory()->create(['status' => 'batal', 'agreed_price' => 5_000_000]);

    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->where('money.outstanding', 2_000_000)
        ->where('money.received_this_month', 2_000_000)
    );
});

test('dashboard lists domains and hosting expiring within 30 days or overdue, oldest first', function () {
    $this->travelTo('2026-12-26');
    $client = Client::create(['name' => 'Toko Sari']);
    $client->websites()->create(['domain' => 'tokosari.id', 'domain_expires_at' => '2027-01-20', 'hosting_expires_at' => '2027-01-02']);
    $client->websites()->create(['domain' => 'lama.id', 'domain_expires_at' => '2026-12-01', 'hosting_expires_at' => '2027-06-01']);

    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->has('expiring', 3)
        ->where('expiring.0.domain', 'lama.id')
        ->where('expiring.1.kind', 'hosting')
        ->where('expiring.1.expires_at', '2027-01-02')
        ->where('expiring.2.kind', 'domain')
        ->where('expiring.2.client_name', 'Toko Sari')
    );
});
