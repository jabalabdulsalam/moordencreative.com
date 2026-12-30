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
                'title' => 'Moorden Creative | Bikin Website Profesional, Terpercaya, dan Terjangkau.',
                'description' => 'Website profesional untuk importir, jasa impor, distributor pipa HDPE, LSM, dan yayasan. Sudah termasuk domain, hosting, SSL, dan email bisnis selama berlangganan.',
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
                'title' => 'Paket Harga | Biaya Jasa Pembuatan Website Terjangkau',
                'description' => 'Bandingkan paket pembuatan website Moorden Creative: harga tahun pertama, isi paket, dan biaya perpanjangan per tahun.',
            ],
            'packages' => $this->catalog->packages(),
        ]);
    }

    public function portfolio(): Response
    {
        return Inertia::render('public/portfolio', [
            'meta' => [
                'title' => 'Portofolio | Contoh Website Klien yang Sudah Online',
                'description' => 'Website yang sudah tayang untuk perusahaan importir, jasa impor, distributor pipa HDPE, LSM, yayasan, kantor hukum, dan portal berita.',
            ],
            'industries' => config('portofolio.industries'),
            'items' => $this->portfolios->published()->map(fn (Portfolio $p) => $p->card()),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('public/contact', [
            'meta' => [
                'title' => 'Hubungi Kami | Konsultasi Pembuatan Website via WhatsApp',
                'description' => 'Tanya dulu sebelum pesan. Hubungi Moorden Creative lewat WhatsApp atau email, kami bantu pilihkan desain dan paket yang sesuai.',
            ],
        ]);
    }

    public function legal(): Response
    {
        return Inertia::render('public/legal', [
            'meta' => [
                'title' => 'Syarat, Privasi, dan Pengembalian | Ketentuan Layanan',
                'description' => 'Syarat layanan, kebijakan privasi, dan kebijakan pengembalian uang muka jasa pembuatan website Moorden Creative.',
            ],
        ]);
    }

    public function faq(): Response
    {
        return Inertia::render('public/faq', [
            'meta' => [
                'title' => 'FAQ | Pertanyaan Seputar Jasa Pembuatan Website',
                'description' => 'Jawaban soal lama pengerjaan, bahan yang perlu disiapkan, pembayaran, dan perubahan isi website di Moorden Creative.',
            ],
            'faqs' => $this->catalog->faqs(),
        ]);
    }
}
