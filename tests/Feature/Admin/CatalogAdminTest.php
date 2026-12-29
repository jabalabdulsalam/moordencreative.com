<?php

use App\Models\Category;
use App\Models\Order;
use App\Models\Package;
use App\Models\Template;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

function actingAsAdmin(): void
{
    test()->actingAs(User::factory()->withTwoFactor()->create());
}

test('admin pages require login and two factor', function (string $route) {
    $this->get(route($route))->assertRedirect(route('login'));

    $this->actingAs(User::factory()->create());
    $this->get(route($route))->assertRedirect(route('two-factor.setup'));
})->with(['admin.categories.index', 'admin.templates.index', 'admin.packages.index']);

test('admin can add and rename a category', function () {
    actingAsAdmin();

    $this->post(route('admin.categories.store'), ['name' => 'Klinik', 'slug' => 'klinik'])->assertSessionHasNoErrors();
    $category = Category::sole();

    $this->put(route('admin.categories.update', $category), ['name' => 'Klinik Gigi', 'slug' => 'klinik-gigi'])->assertSessionHasNoErrors();
    expect($category->fresh()->only('name', 'slug'))->toBe(['name' => 'Klinik Gigi', 'slug' => 'klinik-gigi']);
});

test('admin can delete an unused category', function () {
    actingAsAdmin();
    $category = Category::factory()->create();

    $this->delete(route('admin.categories.destroy', $category))->assertSessionHasNoErrors();

    expect(Category::count())->toBe(0);
});

test('category still used by templates cannot be deleted', function () {
    actingAsAdmin();
    $category = Category::factory()->create();
    Template::factory()->count(2)->create(['category_id' => $category->id]);

    $this->delete(route('admin.categories.destroy', $category))
        ->assertSessionHasErrors(['category' => 'Kategori masih dipakai 2 template. Pindahkan template dulu.']);

    expect($category->fresh())->not->toBeNull();
});

test('category slug must be unique and url safe', function () {
    actingAsAdmin();
    Category::factory()->create(['slug' => 'sekolah']);

    $this->post(route('admin.categories.store'), ['name' => 'Sekolah', 'slug' => 'sekolah'])->assertSessionHasErrors('slug');
    $this->post(route('admin.categories.store'), ['name' => 'X', 'slug' => 'Ada Spasi'])->assertSessionHasErrors('slug');
});

test('admin can create a package with one feature per line', function () {
    actingAsAdmin();

    $this->post(route('admin.packages.store'), [
        'name' => 'Paket Dasar',
        'slug' => 'dasar',
        'price' => 1500000,
        'features' => "Desain dari template\n\n  Domain .com 1 tahun  \r\nHosting 1 tahun",
        'duration' => '7 hari kerja',
        'revisions' => 2,
        'renewal_fee' => 750000,
        'is_visible' => true,
    ])->assertSessionHasNoErrors();

    expect(Package::sole()->features)->toBe(['Desain dari template', 'Domain .com 1 tahun', 'Hosting 1 tahun']);
});

test('admin can hide a template', function () {
    actingAsAdmin();
    $template = Template::factory()->create();

    $this->put(route('admin.templates.update', $template), [
        ...$template->only('name', 'slug', 'category_id'),
        'is_visible' => false,
    ])->assertSessionHasNoErrors();

    expect($template->fresh()->is_visible)->toBeFalse();
});

test('admin can delete an unused template together with its files', function () {
    actingAsAdmin();
    Storage::fake('local');
    Storage::fake('public');
    Storage::disk('local')->put('demos/abc/index.html', 'x');
    Storage::disk('public')->put('templates/p.jpg', 'x');
    $template = Template::factory()->create(['demo_path' => 'demos/abc', 'preview_path' => 'templates/p.jpg']);

    $this->delete(route('admin.templates.destroy', $template))->assertSessionHasNoErrors();

    expect(Template::count())->toBe(0)
        ->and(Storage::disk('local')->exists('demos/abc'))->toBeFalse()
        ->and(Storage::disk('public')->exists('templates/p.jpg'))->toBeFalse();
});

test('templates and packages used by orders cannot be deleted', function () {
    actingAsAdmin();
    $order = Order::factory()->create([
        'template_id' => Template::factory()->create()->id,
        'package_id' => Package::factory()->create()->id,
    ]);

    $this->delete(route('admin.templates.destroy', $order->template_id))->assertSessionHasErrors('template');
    $this->delete(route('admin.packages.destroy', $order->package_id))->assertSessionHasErrors('package');

    expect(Template::count())->toBe(1)->and(Package::count())->toBe(1);
});
