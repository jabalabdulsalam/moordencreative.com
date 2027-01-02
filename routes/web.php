<?php

use App\Http\Controllers\Admin\ArticleController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PackageController;
use App\Http\Controllers\Admin\PortfolioController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\TemplateController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Admin\WebsiteController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\DemoController;
use App\Http\Controllers\DomainController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;

// Demo disajikan dari subdomain terpisah tanpa sesi/cookie agar skrip template terisolasi dari situs utama.
Route::domain(config('app.demo_domain'))->withoutMiddleware('web')->group(function () {
    Route::get('{template}/{path?}', DemoController::class)->where('path', '.*')->name('demo.show');
});

Route::get('/', [PageController::class, 'home'])->name('home');
Route::get('templates', [CatalogController::class, 'index'])->name('catalog.index');
Route::get('templates/{slug}', [CatalogController::class, 'show'])->name('catalog.show');
Route::get('paket', [PageController::class, 'packages'])->name('packages');
Route::get('faq', [PageController::class, 'faq'])->name('faq');
Route::get('pesan', [OrderController::class, 'create'])->name('order.create');
Route::post('pesan', [OrderController::class, 'store'])->middleware('throttle:orders')->name('order.store');
Route::get('pesan/{number}/terkirim', [OrderController::class, 'sent'])->middleware('signed')->name('order.sent');
Route::get('sitemap.xml', SitemapController::class)->name('sitemap');
Route::get('llms.txt', fn () => response()->view('llms')->header('Content-Type', 'text/plain; charset=UTF-8'))->name('llms');
Route::get('kebijakan', [PageController::class, 'legal'])->name('legal');
Route::get('jurnal', [JournalController::class, 'index'])->name('journal.index');
Route::get('jurnal/{slug}', [JournalController::class, 'show'])->name('journal.show');
Route::get('kontak', [PageController::class, 'contact'])->name('contact');
Route::get('portofolio', [PageController::class, 'portfolio'])->name('portfolio');
Route::get('layanan/{slug}', [ServiceController::class, 'show'])->name('services.show');
Route::get('cek-domain', DomainController::class)->middleware('throttle:20,1')->name('domain.check');

Route::middleware(['auth', 'verified', '2fa', 'can:admin'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('categories', CategoryController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('templates', TemplateController::class)->except('show');
        Route::resource('packages', PackageController::class)->except('show');
        Route::get('orders/{order}/invoice', [AdminOrderController::class, 'invoice'])->name('orders.invoice');
        Route::resource('orders', AdminOrderController::class)->only(['index', 'show', 'update']);
        Route::post('clients/import', [ClientController::class, 'import'])->name('clients.import');
        Route::resource('clients', ClientController::class)->except('show');
        Route::resource('clients.websites', WebsiteController::class)->shallow()->only(['store', 'update', 'destroy']);
        Route::resource('portfolios', PortfolioController::class)->except('show');
        Route::resource('testimonials', TestimonialController::class)->except('show');
        Route::resource('articles', ArticleController::class)->except('show');
        Route::resource('faqs', FaqController::class)->only(['store', 'update', 'destroy']);
        Route::get('settings', [SettingController::class, 'edit'])->name('settings.edit');
        Route::put('settings', [SettingController::class, 'update'])->name('settings.update');
    });
});

require __DIR__.'/settings.php';
