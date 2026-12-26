<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $names = ['Produk Impor', 'Pipa & Industri', 'Law Firm', 'LSM & Yayasan', 'UMKM', 'Pendidikan', 'Media & Berita'];

        foreach ($names as $name) {
            Category::firstOrCreate(['slug' => Str::slug(str_replace(['/', '&'], ' ', $name))], ['name' => $name]);
        }
    }
}
