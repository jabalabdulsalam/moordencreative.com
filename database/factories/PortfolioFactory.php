<?php

namespace Database\Factories;

use App\Models\Portfolio;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Portfolio> */
class PortfolioFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->company(),
            'website_url' => 'https://'.fake()->unique()->domainName(),
            'has_consent' => true,
            'is_visible' => true,
        ];
    }
}
