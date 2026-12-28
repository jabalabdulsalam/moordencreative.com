<?php

namespace Database\Seeders;

use App\Models\Portfolio;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/** Website klien asli untuk halaman /portofolio. Gambar sumber ada di database/seeders/portfolio/{domain}.jpg. */
class PortfolioSeeder extends Seeder
{
    private const ROWS = [
        ['Yayasan APEL Green Aceh', 'https://apelgreenaceh.org', 'lsm', 'Melindungi hutan hujan tropis Aceh, memperkuat hak masyarakat adat, dan mendorong transisi energi yang berkeadilan.'],
        ['Aramco Cargo', 'https://aramcocargo.com', 'importir', 'Jasa impor door to door dari supplier luar negeri sampai alamat tujuan, sesuai regulasi impor.'],
        ['Bihaba', 'https://bihaba.co', 'media-berita', 'Portal berita teraktual.'],
        ['PT Berkah Laksamana Chengho', 'https://blc-cargo.com', 'importir', 'Freight forwarding dan impor door to door dari Asia dan Eropa: udara, laut, dan darat.'],
        ['BLC Import Service', 'https://blc-importservice.com', 'importir', 'Freight forwarding, customs clearance, dan layanan door to door dari Jakarta.'],
        ['Depo Pipa HDPE', 'https://depopipahdpe.id', 'pipa-hdpe', 'Katalog pipa HDPE, fitting, dan mesin las pipa untuk proyek air bersih.'],
        ['Gudang Pipa Indonesia', 'https://distributormesinhdpe.com', 'pipa-hdpe', 'Distributor mesin las pipa HDPE, stok siap kirim, bergaransi resmi.'],
        ['HGP Law Firm', 'https://hgplawfirm.com', 'law-firm', 'Kantor hukum modern dengan layanan yang inovatif dan berorientasi solusi.'],
        ['Gudang Pipa HDPE Indonesia', 'https://infogudanghdpe.id', 'pipa-hdpe', 'Informasi produk pipa HDPE dari gudang.'],
        ['Bexindo Cargo', 'https://jasaimporborongan.com', 'importir', 'Impor borongan resmi, door to door, jalur laut dan udara.'],
        ['Bexindo Cargo', 'https://jasaimportborongan.com', 'importir', 'Impor borongan dari China dengan biaya transparan.'],
        ['Jasa Pembelian Luar Negeri', 'https://jasapembelianluarnegeri.com', 'importir', 'Jasa beli barang dari Alibaba, eBay, Amazon, dan marketplace luar negeri lain.'],
        ['Narapolitika', 'https://narapolitika.net', 'media-berita', 'Portal berita aktual dan terpercaya.'],
        ['Yayasan Pawang Uteun Aceh', 'https://pawanguteun.org', 'lsm', 'Yayasan pelestarian hutan Aceh: menjaga hutan, merawat kehidupan.'],
        ['Seulawah Law Firm', 'https://seulawahlawfirm.com', 'law-firm', 'Firma hukum untuk individu, korporasi, dan institusi publik, fokus pada sektor energi dan SDA serta litigasi.'],
        ['SMK Al-Fitri Beureunuen', 'https://smk-alfitri.sch.id', 'pendidikan', 'Website resmi SMK Al-Fitri Beureunuen.'],
        ['TIC Express', 'https://tic-express.com', 'importir', 'Jasa belanja di marketplace China (1688, Alibaba, Taobao) sampai impor ke gudang pelanggan.'],
        ['Toko Pipa HDPE', 'https://tokopipahdpe.com', 'pipa-hdpe', 'Pipa HDPE PN10–PN16 berbagai merek dan ukuran, berstandar SNI.'],
        ['TPM Cargo', 'https://tpm-cargo.com', 'importir', 'Jasa impor barang profesional dengan biaya transparan.'],
        ['PT. SEO Inti Pratama', 'https://mesinlaspipahdpe.com', 'pipa-hdpe', 'Distributor pipa HDPE, fitting, dan mesin las butt fusion & electrofusion di Jakarta Timur.'],
        ['Yayasan Bale Konstitusi Merdeka', 'https://balekonstitusimerdeka.or.id', 'lsm', 'Yayasan di Aceh untuk pendidikan konstitusi, bantuan hukum, dan kajian hukum tata negara.'],
    ];

    public function run(): void
    {
        foreach (self::ROWS as $i => [$name, $url, $industry, $description]) {
            $domain = parse_url($url, PHP_URL_HOST);
            $path = "portfolios/{$domain}.jpg";
            $source = database_path("seeders/portfolio/{$domain}.jpg");

            if (is_file($source) && ! Storage::disk('public')->exists($path)) {
                Storage::disk('public')->put($path, (string) file_get_contents($source));
            }

            Portfolio::updateOrCreate(['website_url' => $url], [
                'name' => $name,
                'industry' => $industry,
                'description' => $description,
                'screenshot_path' => Storage::disk('public')->exists($path) ? $path : null,
                'has_consent' => true,
                'is_visible' => true,
                'sort_order' => $i + 1,
            ]);
        }
    }
}
