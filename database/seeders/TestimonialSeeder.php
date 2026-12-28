<?php

namespace Database\Seeders;

use App\Models\Portfolio;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Testimoni sementara untuk setiap website portofolio. Nama pemilik dan kutipan masih lorem ipsum;
 * ganti dengan testimoni asli lewat admin. Sengaja tidak dipanggil DatabaseSeeder.
 */
class TestimonialSeeder extends Seeder
{
    private const OWNERS = ['Lorem Ipsum', 'Dolor Sit', 'Amet Consectetur', 'Adipiscing Elit', 'Sed Eiusmod', 'Tempor Incididunt', 'Labore Dolore'];

    private const QUOTES = [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    ];

    public function run(): void
    {
        $portfolios = Portfolio::orderBy('sort_order')->orderBy('id')->get();

        foreach ($portfolios as $i => $portfolio) {
            $screenshot = null;
            if ($portfolio->screenshot_path && Storage::disk('public')->exists($portfolio->screenshot_path)) {
                // Salinan sendiri, karena menghapus testimoni ikut menghapus file tangkapan layarnya.
                $screenshot = 'testimonials/'.basename($portfolio->screenshot_path);
                if (! Storage::disk('public')->exists($screenshot)) {
                    Storage::disk('public')->copy($portfolio->screenshot_path, $screenshot);
                }
            }

            Testimonial::updateOrCreate(['website_url' => $portfolio->website_url], [
                'client_name' => self::OWNERS[$i % count(self::OWNERS)],
                'business_name' => $portfolio->name,
                'quote' => self::QUOTES[$i % count(self::QUOTES)],
                'rating' => 5,
                'screenshot_path' => $screenshot,
                'has_consent' => true,
                'is_visible' => true,
                'sort_order' => $portfolio->sort_order,
            ]);
        }
    }
}
