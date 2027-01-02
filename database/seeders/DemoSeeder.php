<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Category;
use App\Models\Client;
use App\Models\Faq;
use App\Models\Order;
use App\Models\Package;
use App\Models\Portfolio;
use App\Models\Setting;
use App\Models\Template;
use App\Models\Testimonial;
use App\Models\User;
use App\Models\Website;
use App\Services\TemplateArchive;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;
use Laravel\Fortify\Fortify;
use RuntimeException;
use ZipArchive;

/**
 * Data contoh untuk mencoba login dan alur pesanan di lokal. Semua nama dan isi fiktif.
 * Jalankan: php artisan db:seed --class=DemoSeeder
 */
class DemoSeeder extends Seeder
{
    private const ADMIN_EMAIL = 'admin-demo@moordencreative.test';

    private const ADMIN_PASSWORD = 'demo-admin-123';

    private const TEMPLATES = [
        ['produk-impor', 'jasa-impor-01', 'Lintas Samudra Impor', '#0B4F8A', 'Jasa impor barang dari Tiongkok dan Korea, dari pemesanan sampai gudang Anda.'],
        ['umkm', 'agri-01', 'Kebun Tani Makmur', '#3F7D20', 'Pemasok sayur dan buah segar langsung dari kebun untuk restoran dan pasar.'],
        ['umkm', 'craft-01', 'Anyaman Nusantara', '#8A5A2B', 'Kerajinan anyaman rotan dan pandan buatan tangan perajin desa.'],
        ['pipa-industri', 'hdpe-01', 'Pipa Nusantara HDPE', '#1F6F43', 'Distributor pipa HDPE dan fitting untuk proyek air bersih dan irigasi.'],
        ['umkm', 'otomotif-01', 'Bengkel Sinar Motor', '#374151', 'Servis berkala, ganti oli, dan perbaikan mesin motor dengan antrean online.'],
        ['umkm', 'resto-01', 'Warung Rasa Bunda', '#B45309', 'Masakan rumahan dengan menu harian dan pesan antar di sekitar kota.'],
        ['law-firm', 'lawfirm-01', 'Wijaya & Rekan', '#1E2A44', 'Kantor hukum untuk perkara bisnis, ketenagakerjaan, dan perdata.'],
        ['lsm-yayasan', 'ngo-01', 'Yayasan Tunas Hijau', '#2E7D32', 'Program penanaman pohon dan pendidikan lingkungan di desa.'],
        ['pendidikan', 'sekolah-01', 'SD Cahaya Ilmu', '#C2410C', 'Sekolah dasar dengan kelas kecil dan kegiatan alam setiap pekan.'],
        ['pendidikan', 'bimbel-01', 'Bimbel Juara Bersama', '#6D28D9', 'Bimbingan belajar SD sampai SMA, kelas kecil dan les privat.'],
        ['media-berita', 'berita-01', 'Kabar Kota Harian', '#B91C1C', 'Portal berita lokal: peristiwa, ekonomi, dan olahraga kota.'],
    ];

    public function run(TemplateArchive $archive, TwoFactorAuthenticationProvider $twoFactor): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('DemoSeeder tidak boleh dijalankan di production.');
        }

        $this->call(CategorySeeder::class);

        $secret = $this->admin($twoFactor);
        $this->settings();
        $this->templates($archive);
        $packages = $this->packages();
        $this->faqs();
        $this->orders($packages);
        $this->clients();
        $this->testimonials();
        $this->articles();

        $this->command->newLine();
        $this->command->info('Data demo siap.');
        $this->command->line('  Login admin  : '.self::ADMIN_EMAIL.' / '.self::ADMIN_PASSWORD);
        $this->command->line("  Kunci 2FA    : {$secret}  (masukkan manual di Google Authenticator / Authy)");
        $this->command->line('  Kode cadangan: DEMO-0001 s.d. DEMO-0008 (masing-masing sekali pakai)');
    }

    private function admin(TwoFactorAuthenticationProvider $twoFactor): string
    {
        $user = User::firstOrNew(['email' => self::ADMIN_EMAIL]);
        $secret = $user->exists && $user->two_factor_secret
            ? Fortify::currentEncrypter()->decrypt($user->two_factor_secret)
            : $twoFactor->generateSecretKey();

        $user->forceFill([
            'name' => 'Admin Demo',
            'password' => self::ADMIN_PASSWORD,
            'is_admin' => true,
            'email_verified_at' => now(),
            'two_factor_secret' => Fortify::currentEncrypter()->encrypt($secret),
            'two_factor_recovery_codes' => Fortify::currentEncrypter()->encrypt(json_encode(
                collect(range(1, 8))->map(fn (int $i) => sprintf('DEMO-%04d', $i))->all(),
            )),
            'two_factor_confirmed_at' => now(),
        ])->save();

        return $secret;
    }

    private function settings(): void
    {
        foreach ([
            'whatsapp' => '6280000000000',
            'contact_email' => 'halo@moordencreative.test',
            'notification_email' => self::ADMIN_EMAIL,
            'hours' => 'Senin–Jumat, 09.00–17.00 WIB (contoh)',
            'promo_text' => 'Contoh promo: gratis 1 kali revisi tambahan untuk pesanan bulan ini',
        ] as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget('settings');
    }

    private function templates(TemplateArchive $archive): void
    {
        $workDir = storage_path('app/demo-build');

        foreach (self::TEMPLATES as $i => [$categorySlug, $slug, $name, $color, $tagline]) {
            if (Template::where('slug', $slug)->exists()) {
                Template::where('slug', $slug)->update(['category_id' => Category::where('slug', $categorySlug)->value('id')]);

                continue;
            }

            $zipPath = $this->buildDemoZip($workDir, $slug, $name, $color, $tagline);
            $demoPath = 'demos/'.Str::lower((string) Str::ulid());
            $archive->extract($zipPath, Storage::disk('local')->path($demoPath));

            $previewPath = "templates/{$slug}.jpg";
            Storage::disk('public')->put($previewPath, $this->previewImage($name, $color));

            Template::create([
                'category_id' => Category::where('slug', $categorySlug)->value('id'),
                'name' => $name,
                'slug' => $slug,
                'description' => $tagline,
                'demo_path' => $demoPath,
                'preview_path' => $previewPath,
                'is_visible' => true,
                'is_featured' => $i < 3,
            ]);
        }

        File::deleteDirectory($workDir);
    }

    /** @return Collection<string, Package> */
    private function packages(): Collection
    {
        // Paket dinamai menurut kemampuan website, bukan jenis usaha. Harga dari pemilik (22 Des 2026), harga Bisnis masih usulan.
        $subscription = 'Domain, hosting, SSL, dan maintenance selama berlangganan';
        $rows = [
            // slug, nama, cocok untuk, harga tahun pertama, "mulai dari", isi, langganan per tahun, lama, revisi, rekomendasi, tampil
            ['starter', 'Starter', 'Untuk UMKM, LSM, dan kantor jasa yang butuh profil resmi dan jarang mengubah isi.', 2_500_000, false, ['Halaman beranda, profil, layanan, galeri, dan kontak', 'Tombol WhatsApp dan peta lokasi', '5 email nama usaha, misalnya info@namausaha.com', $subscription], 1_800_000, null, null, false, true],
            ['bisnis', 'Bisnis', 'Untuk usaha yang rutin menambah isi: katalog produk, berita, atau artikel.', 3_500_000, false, ['Semua isi paket Starter', 'Dashboard untuk menambah produk, berita, atau artikel sendiri', 'Katalog produk per kategori atau portal berita', 'Halaman legalitas dan tombol minta penawaran', $subscription], 1_800_000, null, null, true, true],
            ['pro', 'Pro', 'Untuk usaha yang ingin menerima pesanan dan pembayaran langsung di website.', 6_000_000, true, ['Semua isi paket Bisnis', 'Keranjang belanja dan checkout', 'Pembayaran online lewat payment gateway', 'Terhubung ke jasa pengiriman', $subscription], 4_000_000, null, null, false, true],
            // Disembunyikan dari situs: dibahas lewat halaman layanan Sistem Custom.
            ['sistem-custom', 'Sistem Custom', 'Untuk sekolah, instansi, dan perusahaan yang butuh sistem sesuai alur kerjanya.', null, false, ['Ujian CAT berbasis komputer', 'Presensi karyawan atau siswa', 'Sistem lain sesuai alur kerja Anda'], null, null, null, false, false],
        ];

        return collect($rows)->mapWithKeys(fn (array $r, int $i) => [$r[0] => Package::updateOrCreate(['slug' => $r[0]], [
            'name' => $r[1], 'tagline' => $r[2], 'price' => $r[3], 'is_starting_price' => $r[4], 'features' => $r[5],
            'renewal_fee' => $r[6], 'duration' => $r[7], 'revisions' => $r[8], 'change_fee' => null,
            'is_popular' => $r[9], 'is_visible' => $r[10], 'sort_order' => $i + 1,
        ])]);
    }

    private function faqs(): void
    {
        $rows = [
            ['Berapa lama website saya selesai?', 'Tergantung jenis website dan kelengkapan materi. Perkiraan waktunya kami sampaikan saat membahas pesanan Anda.'],
            ['Apakah saya bisa mengubah isi website sendiri?', 'Di paket Starter, perubahan isi kami kerjakan setelah Anda kirim lewat WhatsApp. Paket Bisnis dan Pro punya dashboard, jadi Anda bisa menambah produk, berita, atau artikel sendiri.'],
            ['Apa yang perlu saya siapkan?', 'Logo, foto usaha, teks profil singkat, dan daftar layanan atau produk. Kirim lewat tautan Google Drive di formulir.'],
            ['Bagaimana cara pembayarannya?', 'Transfer bank: uang muka setelah harga disepakati, pelunasan setelah website disetujui.'],
            ['Apakah website saya pasti muncul di halaman pertama Google?', 'Tidak ada yang bisa menjamin itu. Kami memasang judul, deskripsi, dan sitemap agar website mudah dibaca mesin pencari.'],
        ];

        foreach ($rows as $i => [$question, $answer]) {
            Faq::updateOrCreate(['question' => $question], ['answer' => $answer, 'sort_order' => $i + 1]);
        }
    }

    /** @param Collection<string, Package> $packages */
    private function orders(Collection $packages): void
    {
        if (Order::where('email', 'like', '%@contoh.test')->exists()) {
            return;
        }

        $templates = Template::pluck('id', 'slug');
        $rows = [
            // [hari lalu, status, nama, usaha, template, paket, harga, dp, pelunasan]
            [20, 'selesai', 'Andi Pratama', 'CV Lintas Samudra', 'jasa-impor-01', 'bisnis', 2_500_000, 1_250_000, 1_250_000],
            [15, 'dikerjakan', 'Siti Rahmawati', 'Yayasan Tunas Hijau', 'ngo-01', 'starter', 2_500_000, 1_250_000, null],
            [10, 'deal', 'Budi Santoso', 'PT Pipa Sejahtera', 'hdpe-01', 'bisnis', 6_500_000, null, null],
            [7, 'dibahas', 'Dewi Lestari', 'Wijaya & Rekan', 'lawfirm-01', 'starter', null, null, null],
            [5, 'batal', 'Rudi Hartono', 'Bimbel Cerdas', 'bimbel-01', 'starter', null, null, null],
            [2, 'baru', 'Maya Sari', 'SD Cahaya Ilmu', 'sekolah-01', 'sistem-custom', null, null, null],
            [1, 'baru', 'Joko Susilo', 'Kabar Kota', 'berita-01', 'bisnis', null, null, null],
            [0, 'baru', 'Rina Wulandari', 'Toko Kue Rina', null, null, null, null, null],
        ];

        foreach ($rows as $i => [$daysAgo, $status, $name, $business, $template, $package, $price, $dp, $final]) {
            $createdAt = now()->subDays($daysAgo)->subHours(8 - $i)->startOfMinute();
            $order = Order::create([
                'number' => (string) Str::ulid(),
                'status' => $status,
                'category_id' => $template ? Template::whereKey($templates[$template])->value('category_id') : Category::where('slug', 'produk-impor')->value('id'),
                'template_id' => $template ? $templates[$template] : null,
                'package_id' => $package ? $packages[$package]->id : null,
                'name' => $name,
                'whatsapp' => '6281200000'.str_pad((string) ($i + 1), 3, '0', STR_PAD_LEFT),
                'email' => Str::slug($name, '.').'@contoh.test',
                'business_name' => $business,
                'business_profile' => "{$business} adalah usaha fiktif untuk data contoh. Target pengunjung: calon pelanggan di sekitar kota.",
                'goals' => 'Agar calon pelanggan mudah menemukan informasi dan menghubungi lewat WhatsApp.',
                'pages' => ['Beranda', 'Tentang Kami', 'Layanan', 'Kontak'],
                'domain' => Str::slug($business).'.com',
                'timeline' => $i % 2 ? 'Bulan depan' : null,
                'consented_at' => $createdAt,
                'internal_notes' => $status === 'dibahas' ? 'Minta warna biru tua, tunggu logo dari klien.' : null,
                'agreed_price' => $price,
                'down_payment' => $dp,
                'down_payment_paid_at' => $dp ? $createdAt->addDays(2)->toDateString() : null,
                'final_payment' => $final,
                'final_payment_paid_at' => $final ? $createdAt->addDays(12)->toDateString() : null,
            ]);
            $order->forceFill([
                'number' => sprintf('MC-%s-%04d', $createdAt->format('ymd'), $order->id),
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ])->save();
        }
    }

    private function clients(): void
    {
        $rows = [
            ['CV Lintas Samudra', 'andi.pratama@contoh.test', 'lintassamudra.com', 'Bisnis', 5],
            ['Klinik Gigi Senyum', 'admin@klinik-senyum.contoh.test', 'kliniksenyum.com', 'Starter', 25],
            ['Koperasi Maju Bersama', 'pengurus@kopmaju.contoh.test', 'kopmaju.or.id', 'Starter', 60],
            ['Toko Bangunan Kokoh', null, 'tbkokoh.com', 'Starter', -3],
        ];

        foreach ($rows as [$name, $email, $domain, $package, $days]) {
            $client = Client::firstOrCreate(['name' => $name], ['email' => $email, 'whatsapp' => '6281300000000']);
            Website::updateOrCreate(['domain' => $domain], [
                'client_id' => $client->id,
                'package' => $package,
                'domain_expires_at' => now()->addDays($days)->toDateString(),
                'hosting_expires_at' => now()->addDays($days + 10)->toDateString(),
            ]);
        }
    }

    private function testimonials(): void
    {
        // Testimoni fiktif untuk mencoba tampilan; tandai "(contoh)" agar tidak tertukar dengan testimoni asli.
        $rows = [
            ['Andi Pratama', 'CV Lintas Samudra (contoh)', 'https://lintassamudra.contoh', 'importir', 'Profil perusahaan importir dengan katalog barang dari Tiongkok dan Korea serta formulir permintaan penawaran.', 'Prosesnya jelas dari awal. Harga disepakati di WhatsApp, lalu website jadi sesuai yang kami minta. Sekarang calon pembeli bisa lihat katalog impor kami sebelum menghubungi.', 'jasa-impor-01'],
            ['Siti Rahmawati', 'Yayasan Tunas Hijau (contoh)', 'https://tunashijau.contoh', 'lsm', 'Profil yayasan dengan daftar program, galeri kegiatan, dan tombol donasi lewat WhatsApp.', 'Kami hanya kirim logo, foto kegiatan, dan profil singkat. Sisanya dikerjakan rapi, dan halaman programnya enak dibuka dari ponsel.', 'ngo-01'],
            ['Dewi Lestari', 'Wijaya & Rekan (contoh)', 'https://wijayarekan.contoh', 'law-firm', 'Profil kantor hukum dengan bidang praktik, profil advokat, dan formulir konsultasi.', 'Revisi ditanggapi cepat dan tidak ada biaya tambahan yang tiba-tiba muncul. Website kantor kami terlihat jauh lebih meyakinkan.', 'lawfirm-01'],
            ['Budi Santoso', 'PT Pipa Nusantara (contoh)', 'https://pipanusantara.contoh', 'pipa-hdpe', 'Katalog pipa HDPE dan fitting lengkap dengan tabel ukuran, sertifikat SNI, dan formulir permintaan penawaran proyek.', 'Tabel ukuran pipa sekarang bisa langsung dibuka kontraktor dari HP. Tim penjualan tidak perlu lagi mengirim brosur PDF berkali-kali.', 'hdpe-01'],
            ['Joko Susilo', 'Kabar Kota Harian (contoh)', 'https://kabarkota.contoh', 'media-berita', 'Portal berita lokal dengan rubrik peristiwa, ekonomi, dan olahraga, dikelola tim redaksi lewat dashboard.', 'Redaksi kami sekarang bisa menerbitkan berita sendiri dari dashboard, tanpa menunggu bantuan teknis.', 'berita-01'],
        ];

        foreach ($rows as $i => [$name, $business, $url, $industry, $description, $quote, $template]) {
            Testimonial::updateOrCreate(['client_name' => $name, 'business_name' => $business], [
                'website_url' => $url,
                'quote' => $quote,
                'rating' => 5,
                'screenshot_path' => "templates/{$template}.jpg",
                'has_consent' => true,
                'is_visible' => true,
                'sort_order' => $i,
            ]);
            Portfolio::updateOrCreate(['website_url' => $url], [
                'name' => $business,
                'industry' => $industry,
                'description' => $description,
                'screenshot_path' => "templates/{$template}.jpg",
                'has_consent' => true,
                'is_visible' => true,
                'sort_order' => $i,
            ]);
        }
    }

    private function articles(): void
    {
        $rows = [
            ['bahan-sebelum-membuat-website-usaha', 'Panduan', '5 Bahan yang Perlu Disiapkan Sebelum Membuat Website Usaha', 'Siapkan lima bahan ini lebih dulu, supaya website usaha Anda bisa selesai lebih cepat dan isinya tepat sasaran.', '#D90429', 3,
                "Website yang bagus berawal dari bahan yang lengkap. Semakin siap bahan Anda, semakin cepat website selesai dan semakin sedikit revisi yang dibutuhkan.\n\n## 1. Logo dalam ukuran besar\n\nKirim logo dalam format PNG atau SVG dengan latar transparan. Kalau belum punya logo, tulis nama usaha Anda dengan jelas; kami bisa memakai teks sebagai pengganti sementara.\n\n## 2. Foto usaha dan produk\n\nFoto asli selalu lebih meyakinkan daripada foto stok. Ambil foto di tempat yang terang, misalnya dekat jendela, dan hindari foto yang buram.\n\n## 3. Profil singkat usaha\n\nCukup tiga sampai lima kalimat: apa yang Anda jual atau kerjakan, sejak kapan, dan untuk siapa.\n\n## 4. Daftar layanan atau produk\n\nTuliskan nama, penjelasan singkat, dan harga bila ingin ditampilkan. Daftar ini akan menjadi isi halaman layanan atau katalog.\n\n## 5. Kontak dan alamat\n\nNomor WhatsApp, email, alamat lengkap, dan jam buka. Pastikan nomor yang dicantumkan memang aktif dibalas."],
            ['cara-memilih-nama-domain', 'Domain', 'Cara Memilih Nama Domain yang Mudah Diingat Pelanggan', 'Nama domain adalah alamat usaha Anda di internet. Berikut cara memilih nama yang pendek, mudah dieja, dan tidak membingungkan.', '#142669', 7,
                "Nama domain akan Anda pakai bertahun-tahun: di kartu nama, spanduk, sampai bio Instagram. Pilih dengan teliti sejak awal.\n\n## Pendek dan mudah dieja\n\nUsahakan di bawah 15 huruf dan hindari ejaan yang bisa ditulis dengan beberapa cara. Coba sebutkan nama domain ke teman lewat telepon; kalau mereka langsung bisa menuliskannya, berarti nama itu sudah baik.\n\n## Hindari angka dan tanda hubung\n\nAngka dan tanda hubung sering salah ketik dan sulit diucapkan. Pakai seperlunya saja.\n\n## Pilih ekstensi yang sesuai\n\n.com cocok untuk usaha umum, .co.id untuk badan usaha di Indonesia, .sch.id untuk sekolah, dan .or.id untuk organisasi. Beberapa ekstensi .id membutuhkan dokumen legalitas.\n\n## Cek ketersediaannya\n\nGunakan kotak cek domain di beranda kami. Kalau nama incaran sudah dipakai, coba tambahkan nama kota atau jenis usaha, misalnya tokokuebandung.com."],
            ['arti-gembok-https-di-website', 'Keamanan', 'Kenapa Website Usaha Perlu HTTPS dan Apa Arti Gembok di Browser', 'Ikon gembok di alamat website menandakan koneksi yang aman. Ini alasan kenapa website usaha sebaiknya selalu memakai HTTPS.', '#3F7D20', 12,
                "Pernah melihat tulisan \"Tidak aman\" di samping alamat sebuah website? Itu tanda website tersebut belum memakai HTTPS.\n\n## Apa itu HTTPS\n\nHTTPS mengenkripsi data yang dikirim antara pengunjung dan website. Data seperti isi formulir tidak bisa dibaca pihak lain selama perjalanan.\n\n## Kenapa penting untuk usaha\n\nPengunjung lebih percaya pada website yang menampilkan ikon gembok. Peringatan \"Tidak aman\" sebaliknya bisa membuat calon pelanggan menutup halaman sebelum menghubungi Anda.\n\n## Bagaimana cara memasangnya\n\nHTTPS membutuhkan sertifikat SSL yang dipasang di hosting. Pada website yang kami kerjakan, sertifikat SSL sudah kami pasang dan perpanjang bersama hosting."],
        ];

        $rows[] = ['cara-mengirim-materi-website-lewat-google-drive', 'Tutorial', 'Cara Mengirim Materi Website lewat Google Drive', 'Langkah demi langkah membuat folder Google Drive berisi logo dan foto, lalu membagikan tautannya di formulir pesanan.', '#B45309', 2,
            "Formulir pesanan kami meminta tautan Google Drive berisi logo, foto, dan materi lain. Berikut cara menyiapkannya.\n\n## 1. Buat folder baru\n\nBuka drive.google.com, tekan Baru, lalu pilih Folder. Beri nama yang jelas, misalnya \"Materi Website Toko Kue Rina\".\n\n## 2. Unggah materi\n\nMasukkan logo, foto produk, foto tempat usaha, dan dokumen teks profil. Beri nama file yang jelas, misalnya logo.png atau foto-toko-depan.jpg.\n\n## 3. Atur akses berbagi\n\nKlik kanan folder, pilih Bagikan, lalu ubah Akses umum menjadi \"Siapa saja yang memiliki link\" dengan peran Pelihat.\n\n## 4. Salin tautan ke formulir\n\nTekan Salin link, lalu tempel di kolom \"Tautan logo, foto, dan materi\" pada formulir pesanan."];

        foreach ($rows as [$slug, $category, $title, $excerpt, $color, $daysAgo, $body]) {
            $coverPath = "articles/{$slug}-sampul.jpg";
            if (! Storage::disk('public')->exists($coverPath)) {
                Storage::disk('public')->put($coverPath, $this->previewImage($category, $color, 'Jurnal Moorden Creative'));
            }

            Article::updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'category' => $category,
                'excerpt' => $excerpt,
                'body' => $body,
                'cover_path' => $coverPath,
                'published_at' => now()->subDays($daysAgo)->setTime(9, 0),
            ]);
        }
    }

    private function buildDemoZip(string $workDir, string $slug, string $name, string $color, string $tagline): string
    {
        $dir = "{$workDir}/{$slug}";
        File::ensureDirectoryExists("{$dir}/gambar");
        $initial = e(mb_substr($name, 0, 1));
        $safeName = e($name);
        $safeTagline = e($tagline);

        File::put("{$dir}/index.html", <<<HTML
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{$safeName} (contoh)</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="top">
  <a class="brand" href="index.html"><img src="gambar/logo.svg" alt="" width="36" height="36"> {$safeName}</a>
  <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu"><a href="#tentang">Tentang</a><a href="#layanan">Layanan</a><a href="#kontak">Kontak</a></nav>
</header>
<main>
  <section class="hero">
    <p class="badge">Data contoh fiktif</p>
    <h1>{$safeName}</h1>
    <p>{$safeTagline}</p>
    <a class="btn" href="#kontak">Hubungi kami</a>
  </section>
  <section id="tentang" class="wrap"><h2>Tentang</h2><p>Halaman ini adalah contoh desain dari Moorden Creative. Nama, alamat, dan nomor di sini tidak nyata.</p></section>
  <section id="layanan" class="wrap grid">
    <article><h3>Layanan satu</h3><p>Penjelasan singkat layanan utama.</p></article>
    <article><h3>Layanan dua</h3><p>Penjelasan singkat layanan kedua.</p></article>
    <article><h3>Layanan tiga</h3><p>Penjelasan singkat layanan ketiga.</p></article>
  </section>
  <section id="kontak" class="wrap"><h2>Kontak</h2><p>Jl. Contoh No. 1, Kota Fiktif · 0800-0000-0000</p></section>
</main>
<footer>© {$safeName} · contoh desain</footer>
<script src="script.js"></script>
</body>
</html>
HTML);

        File::put("{$dir}/style.css", <<<CSS
:root { --warna-utama: {$color}; --teks: #1f2933; --latar: #ffffff; }
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: var(--teks); background: var(--latar); line-height: 1.6; }
.top { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; border-bottom: 1px solid #e5e7eb; position: relative; }
.brand { display: flex; align-items: center; gap: 8px; font-weight: 700; color: var(--warna-utama); text-decoration: none; }
nav { display: flex; gap: 20px; }
nav a { color: var(--teks); text-decoration: none; }
.menu-btn { display: none; border: 1px solid #d1d5db; background: none; padding: 6px 12px; border-radius: 6px; }
.hero { background: var(--warna-utama); color: #fff; padding: 72px 20px; text-align: center; }
.hero h1 { font-size: clamp(28px, 6vw, 48px); margin: 8px 0; }
.badge { display: inline-block; background: rgba(255,255,255,.2); padding: 2px 12px; border-radius: 999px; font-size: 14px; }
.btn { display: inline-block; margin-top: 16px; background: #fff; color: var(--warna-utama); padding: 10px 20px; border-radius: 8px; font-weight: 700; text-decoration: none; }
.wrap { max-width: 960px; margin: 0 auto; padding: 48px 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.grid article { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; }
footer { text-align: center; padding: 24px; border-top: 1px solid #e5e7eb; font-size: 14px; }
@media (max-width: 640px) {
  .menu-btn { display: block; }
  nav { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; background: #fff; padding: 12px 20px; border-bottom: 1px solid #e5e7eb; }
  nav.open { display: flex; }
}
CSS);

        File::put("{$dir}/script.js", <<<'JS'
const btn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
btn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
});
JS);

        File::put("{$dir}/gambar/logo.svg", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><rect width=\"36\" height=\"36\" rx=\"8\" fill=\"{$color}\"/><text x=\"18\" y=\"24\" font-size=\"18\" font-family=\"sans-serif\" font-weight=\"700\" fill=\"#fff\" text-anchor=\"middle\">{$initial}</text></svg>");

        $zipPath = "{$workDir}/{$slug}.zip";
        $zip = new ZipArchive;
        $zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);
        foreach (File::allFiles($dir) as $file) {
            $zip->addFile($file->getPathname(), str_replace('\\', '/', $file->getRelativePathname()));
        }
        $zip->close();

        return $zipPath;
    }

    private function previewImage(string $name, string $hex, string $caption = 'Contoh desain - data fiktif'): string
    {
        $rgb = (int) hexdec(ltrim($hex, '#'));

        // Teks digambar di kanvas kecil dengan font bawaan GD lalu diperbesar, agar tidak bergantung pada font sistem.
        $small = imagecreatetruecolor(300, 188);
        imagefill($small, 0, 0, (int) imagecolorallocate($small, ($rgb >> 16) & 0xFF, ($rgb >> 8) & 0xFF, $rgb & 0xFF));
        $white = (int) imagecolorallocate($small, 255, 255, 255);
        imagefilledrectangle($small, 20, 20, 280, 34, (int) imagecolorallocatealpha($small, 255, 255, 255, 90));
        imagestring($small, 5, 20, 80, mb_strimwidth($name, 0, 30, '...'), $white);
        imagestring($small, 3, 20, 104, $caption, $white);
        imagefilledrectangle($small, 20, 140, 120, 160, $white);

        $image = imagecreatetruecolor(1200, 750);
        imagecopyresampled($image, $small, 0, 0, 0, 0, 1200, 750, 300, 188);

        ob_start();
        imagejpeg($image, null, 75);

        return (string) ob_get_clean();
    }
}
