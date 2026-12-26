<?php

namespace Database\Factories;

use App\Models\Article;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Article> */
class ArticleFactory extends Factory
{
    public function definition(): array
    {
        $title = 'Artikel '.fake()->unique()->numberBetween(1, 99999);

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'category' => 'Panduan',
            'excerpt' => fake()->sentence(12),
            'body' => fake()->paragraphs(3, true),
            'published_at' => now()->subDay(),
        ];
    }
}
