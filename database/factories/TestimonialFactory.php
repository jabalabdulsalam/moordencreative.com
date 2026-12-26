<?php

namespace Database\Factories;

use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Testimonial> */
class TestimonialFactory extends Factory
{
    public function definition(): array
    {
        return [
            'client_name' => fake()->name(),
            'business_name' => fake()->company(),
            'website_url' => 'https://'.fake()->unique()->domainName(),
            'quote' => fake()->sentence(16),
            'rating' => 5,
            'has_consent' => true,
            'is_visible' => true,
        ];
    }
}
