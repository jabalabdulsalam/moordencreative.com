<?php

use App\Models\Package;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

function packagePayload(array $overrides = []): array
{
    return [
        'name' => 'Sistem Custom', 'slug' => 'sistem-custom', 'features' => "Website CAT\nPresensi",
        'is_visible' => '1', ...$overrides,
    ];
}

test('a package can be priced on consultation, without duration or revisions', function () {
    $this->post(route('admin.packages.store'), packagePayload(['price' => '', 'duration' => '', 'revisions' => '']))
        ->assertSessionHasNoErrors();

    $package = Package::sole();
    expect($package->price)->toBeNull()
        ->and($package->duration)->toBeNull()
        ->and($package->revisions)->toBeNull();
});

test('a package can be marked as a starting price', function () {
    $this->post(route('admin.packages.store'), packagePayload([
        'name' => 'Toko Online', 'slug' => 'toko-online', 'price' => 6000000, 'is_starting_price' => '1', 'renewal_fee' => 4000000,
    ]))->assertSessionHasNoErrors();

    expect(Package::sole()->is_starting_price)->toBeTrue();
});

test('the hero uses the cheapest priced package and ignores consultation packages', function () {
    Package::factory()->create(['price' => null, 'slug' => 'custom']);
    Package::factory()->create(['price' => 2_500_000, 'slug' => 'company-profile']);
    Package::factory()->create(['price' => 6_000_000, 'slug' => 'toko-online', 'is_starting_price' => true]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('packages', fn ($packages) => collect($packages)->pluck('price')->filter()->min() === 2_500_000)
        ->where('packages', fn ($packages) => collect($packages)->firstWhere('slug', 'custom')['price'] === null)
    );
});

test('a package can have a short "suited for" line', function () {
    $this->post(route('admin.packages.store'), packagePayload([
        'price' => 2500000,
        'tagline' => 'Untuk usaha yang butuh profil resmi.',
    ]))->assertSessionHasNoErrors();

    expect(Package::sole()->tagline)->toBe('Untuk usaha yang butuh profil resmi.');
});
