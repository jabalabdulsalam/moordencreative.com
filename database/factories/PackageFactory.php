<?php

namespace Database\Factories;

use App\Models\Package;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Package> */
class PackageFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->word();

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name),
            'price' => fake()->numberBetween(10, 50) * 100_000,
            'features' => ['Desain dari template', 'Domain .com 1 tahun'],
            'duration' => '7 hari kerja',
            'revisions' => 2,
        ];
    }
}
