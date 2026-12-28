<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Portfolio;
use App\Models\Template;
use App\Models\Testimonial;
use App\Services\ArticleService;
use App\Services\CatalogService;
use App\Services\PortfolioService;
use App\Services\TestimonialService;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function __construct(
        private CatalogService $catalog,
        private TestimonialService $testimonials,
        private PortfolioService $portfolios,
        private ArticleService $articles,
    ) {}

    public function home(): Response
    {
        return Inertia::render('public/home', [
            'meta' => [
                'title' => 'Jasa Pembuatan Website UMKM dan Lembaga',
                'description' => 'Pilih desain, isi formulir, dan website usaha Anda kami kerjakan sampai tayang di domain Anda. Harga tertulis jelas, bayar setelah harga disepakati.',
            ],
            'categories' => $this->catalog->categories(),
            'templates' => $this->catalog->templates()->map(fn (Template $t) => [...$t->card(), 'category_slug' => $t->category->slug]),
            'packages' => $this->catalog->packages(),
            'testimonials' => $this->testimonials->published()->shuffle()->take(5)->values()->map(fn (Testimonial $t) => $t->card()),
            'articles' => $this->articles->latest()->map(fn (Article $a) => $a->card()),
        ]);
    }

    public function packages(): Response
    {
        return Inertia::render('public/packages', [
            'meta' => [
                'title' => 'Paket Harga',
                'description' => 'Bandingkan paket pembuatan website Moorden Creative: harga tahun pertama, isi paket, dan biaya perpanjangan per tahun.',
            ],
            'packages' => $this->catalog->packages(),
        ]);
    }

    public function portfolio(): Response
    {
        return Inertia::render('public/portfolio', [
            'meta' => [
                'title' => 'Portofolio',
                'description' => 'Website yang sudah dikerjakan Moorden Creative untuk UMKM dan lembaga, lengkap dengan cerita dari pemiliknya.',
            ],
            'industries' => config('portofolio.industries'),
            'items' => $this->portfolios->published()->map(fn (Portfolio $p) => $p->card()),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('public/contact', [
            'meta' => [
                'title' => 'Hubungi Kami',
                'description' => 'Tanya dulu sebelum pesan. Hubungi Moorden Creative lewat WhatsApp atau email, kami bantu pilihkan desain dan paket yang sesuai.',
            ],
        ]);
    }

    public function legal(): Response
    {
        return Inertia::render('public/legal', [
            'meta' => [
                'title' => 'Syarat, Privasi, dan Pengembalian',
                'description' => 'Syarat layanan, kebijakan privasi, dan kebijakan pengembalian uang muka jasa pembuatan website Moorden Creative.',
            ],
        ]);
    }

    public function faq(): Response
    {
        return Inertia::render('public/faq', [
            'meta' => [
                'title' => 'Pertanyaan yang Sering Ditanyakan',
                'description' => 'Jawaban soal lama pengerjaan, bahan yang perlu disiapkan, pembayaran, dan perubahan isi website di Moorden Creative.',
            ],
            'faqs' => $this->catalog->faqs(),
        ]);
    }
}
