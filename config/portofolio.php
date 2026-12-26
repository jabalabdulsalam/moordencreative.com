<?php

/*
 * Bidang usaha untuk mengelompokkan halaman /portofolio. Kunci array disimpan di kolom testimonials.industry.
 * service: slug di config/layanan.php untuk tautan "Lihat layanan" (opsional).
 */

return [
    'industries' => [
        'importir' => [
            'name' => 'Importir',
            'title' => 'Website perusahaan importir',
            'text' => 'Katalog produk impor, legalitas usaha, dan formulir permintaan penawaran untuk pembeli di dalam negeri.',
            'service' => 'website-importir-industri',
        ],
        'pipa-hdpe' => [
            'name' => 'Pipa HDPE',
            'title' => 'Website distributor dan pabrik pipa HDPE',
            'text' => 'Katalog ukuran dan spesifikasi pipa, sertifikat produk, dan kontak penjualan untuk kebutuhan proyek.',
            'service' => 'website-importir-industri',
        ],
        'law-firm' => [
            'name' => 'Law Firm',
            'title' => 'Website kantor hukum',
            'text' => 'Bidang praktik, profil advokat, dan formulir konsultasi untuk calon klien.',
            'service' => 'company-profile',
        ],
        'media-berita' => [
            'name' => 'Media & Berita',
            'title' => 'Website portal berita',
            'text' => 'Portal berita dengan dashboard redaksi untuk admin, editor, dan penulis.',
            'service' => 'portal-berita',
        ],
        'lsm' => [
            'name' => 'LSM',
            'title' => 'Website LSM dan yayasan',
            'text' => 'Profil lembaga, program kerja, kabar kegiatan, dan ajakan berdonasi.',
            'service' => 'company-profile',
        ],
        'pendidikan' => [
            'name' => 'Pendidikan',
            'title' => 'Website sekolah',
            'text' => 'Profil sekolah, program keahlian, kabar kegiatan, dan informasi penerimaan siswa baru.',
            'service' => 'company-profile',
        ],
    ],
];
