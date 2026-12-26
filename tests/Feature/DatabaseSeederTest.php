<?php

use App\Models\Category;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    config(['app.admin_email' => 'admin@moordencreative.com', 'app.admin_password' => 'rahasia-panjang-123']);
});

test('seeder creates the general categories once', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(Category::orderBy('id')->pluck('name', 'slug')->all())->toBe([
        'produk-impor' => 'Produk Impor',
        'pipa-industri' => 'Pipa & Industri',
        'law-firm' => 'Law Firm',
        'lsm-yayasan' => 'LSM & Yayasan',
        'umkm' => 'UMKM',
        'pendidikan' => 'Pendidikan',
        'media-berita' => 'Media & Berita',
    ]);
});
