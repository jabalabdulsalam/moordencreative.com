<?php

use App\Models\Category;
use App\Models\Client;
use App\Models\Order;
use App\Models\Template;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Storage;

test('demo seeder fills a working catalogue, orders and a 2fa-ready admin', function () {
    Storage::fake('local');
    Storage::fake('public');

    $this->seed(DemoSeeder::class);
    $this->seed(DemoSeeder::class);

    expect(Template::count())->toBe(11)
        ->and(Category::has('templates')->count())->toBe(7)
        ->and(Order::count())->toBe(8)
        ->and(Client::count())->toBe(4)
        ->and(User::where('email', 'admin-demo@moordencreative.test')->sole()->hasEnabledTwoFactorAuthentication())->toBeTrue();

    $this->post('/login', ['email' => 'admin-demo@moordencreative.test', 'password' => 'demo-admin-123'])
        ->assertRedirect(route('two-factor.login'));
    $this->post(route('two-factor.login.store'), ['recovery_code' => 'DEMO-0001'])->assertRedirect();
    $this->get(route('dashboard'))->assertOk();

    $file = $this->get(route('demo.show', ['lawfirm-01', 'index.html']))->assertOk()->baseResponse->getFile();
    expect($file->getContent())->toContain('Wijaya &amp; Rekan');
});

test('demo seeder refuses to run in production', function () {
    app()->instance('env', 'production');

    app(DemoSeeder::class)->setContainer(app())();
})->throws(RuntimeException::class);
