<?php

namespace Database\Factories;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Order> */
class OrderFactory extends Factory
{
    public function definition(): array
    {
        return [
            'number' => 'MC-'.now()->format('ymd').'-'.fake()->unique()->numerify('####'),
            'name' => fake()->name(),
            'whatsapp' => '62812'.fake()->numerify('#######'),
            'email' => fake()->safeEmail(),
            'business_name' => fake()->company(),
            'business_profile' => fake()->paragraph(),
            'goals' => fake()->sentence(),
            'pages' => ['Beranda', 'Tentang', 'Kontak'],
            'consented_at' => now(),
        ];
    }
}
