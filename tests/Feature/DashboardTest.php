<?php

use App\Enums\OrderStatus;
use App\Models\Client;
use App\Models\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('users without two factor are sent to two factor setup', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('dashboard'))->assertRedirect(route('two-factor.setup'));
});

test('users with two factor can visit the dashboard', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());

    $this->get(route('dashboard'))->assertOk();
});

test('non-admin users cannot open the dashboard or admin pages', function () {
    $this->actingAs(User::factory()->client()->withTwoFactor()->create());

    $this->get(route('dashboard'))->assertForbidden();
    $this->get(route('admin.clients.index'))->assertForbidden();
    $this->get(route('admin.orders.index'))->assertForbidden();
});

test('expiring panel lists overdue domains first and skips far dates', function () {
    $client = Client::create(['name' => 'Toko Maju']);
    $client->websites()->create(['domain' => 'soon.test', 'domain_expires_at' => today()->addDays(5)]);
    $client->websites()->create(['domain' => 'late.test', 'hosting_expires_at' => today()->subDays(3)]);
    $client->websites()->create(['domain' => 'far.test', 'domain_expires_at' => today()->addDays(90)]);
    $this->actingAs(User::factory()->withTwoFactor()->create());

    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->has('expiring', 2)
        ->where('expiring.0.domain', 'late.test')
        ->where('expiring.0.kind', 'hosting')
        ->where('expiring.1.domain', 'soon.test'));
});

test('money received sums both payment dates and respects month boundaries', function () {
    $this->travelTo('2026-03-15 10:00');
    // Februari: uang muka tanggal 28 (akhir bulan) dan pelunasan 1 Feb.
    Order::factory()->create(['agreed_price' => 5_000_000, 'down_payment' => 1_000_000, 'down_payment_paid_at' => '2026-02-28', 'final_payment' => 4_000_000, 'final_payment_paid_at' => '2026-03-01']);
    // Uang muka 31 Maret masuk Maret; pesanan batal tetap dihitung.
    Order::factory()->create(['status' => OrderStatus::Batal, 'down_payment' => 500_000, 'down_payment_paid_at' => '2026-03-31']);
    // 1 April masuk bulan berikutnya, 31 Januari masuk Januari.
    Order::factory()->create(['down_payment' => 300_000, 'down_payment_paid_at' => '2026-04-01', 'final_payment' => 200_000, 'final_payment_paid_at' => '2026-01-31']);

    $this->actingAs(User::factory()->withTwoFactor()->create());
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->where('stats.received.current', 4_500_000)
        ->where('stats.received.previous', 1_000_000)
        ->where('stats.received.change', 350)
        ->where('stats.received.series.3', ['label' => '2026-01-01', 'value' => 200_000])
        ->where('money.received_this_month', 4_500_000)
        ->where('stats.cashflow.1y.11', ['label' => '2026-03-01', 'down_payment' => 500_000, 'final_payment' => 4_000_000]));
});

test('cashflow series keep empty periods as zero', function () {
    $this->travelTo('2026-03-15 10:00');
    Order::factory()->create(['down_payment' => 750_000, 'down_payment_paid_at' => '2026-03-10']);

    $this->actingAs(User::factory()->withTwoFactor()->create());
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->has('stats.cashflow.30d', 30)
        ->where('stats.cashflow.30d.0', ['label' => '2026-02-14', 'down_payment' => 0, 'final_payment' => 0])
        ->where('stats.cashflow.30d.24', ['label' => '2026-03-10', 'down_payment' => 750_000, 'final_payment' => 0])
        ->where('stats.cashflow.30d.29.label', '2026-03-15')
        ->has('stats.cashflow.90d', 13)
        ->where('stats.cashflow.90d.12.label', '2026-03-09')
        ->where('stats.cashflow.90d.12.down_payment', 750_000)
        ->has('stats.cashflow.1y', 12)
        ->where('stats.cashflow.1y.0', ['label' => '2025-04-01', 'down_payment' => 0, 'final_payment' => 0]));
});

test('change is null when last month had nothing', function () {
    $this->travelTo('2026-03-15 10:00');
    Order::factory()->count(2)->create();

    $this->actingAs(User::factory()->withTwoFactor()->create());
    $this->get(route('dashboard'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('stats.orders.current', 2)
        ->where('stats.orders.previous', 0)
        ->where('stats.orders.change', null)
        ->where('stats.received.current', 0)
        ->where('stats.received.change', null)
        ->has('stats.orders.series', 6));
});

test('reports age of the oldest new order and orders with a balance', function () {
    $this->travelTo('2026-03-15 10:00');
    Order::factory()->create(['created_at' => '2026-03-05 23:00']);
    Order::factory()->create(['created_at' => '2026-03-14 08:00']);
    Order::factory()->create(['status' => OrderStatus::Dibahas, 'created_at' => '2026-01-01 08:00', 'agreed_price' => 1_000_000, 'down_payment' => 400_000]);
    Order::factory()->create(['status' => OrderStatus::Selesai, 'agreed_price' => 1_000_000, 'down_payment' => 1_000_000]);

    $this->actingAs(User::factory()->withTwoFactor()->create());
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
        ->where('stats.oldest_new_days', 10)
        ->where('money.outstanding', 600_000)
        ->where('money.outstanding_orders', 1));
});

test('oldest new order age is null without new orders', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());

    $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('stats.oldest_new_days', null));
});
