# {{ config('app.name') }}

> Jasa pembuatan website untuk UMKM, kantor hukum, LSM, yayasan, dan lembaga di Indonesia. Klien memilih desain, mengisi formulir pesanan, lalu website dikerjakan sampai tayang di domain klien. Domain, hosting, SSL, email, dan maintenance termasuk selama berlangganan.

## Layanan

@foreach (config('layanan') as $slug => $service)
- [{!! $service['meta']['title'] !!}]({{ route('services.show', $slug) }}): {!! $service['meta']['description'] !!}
@endforeach

## Halaman utama

- [Paket harga]({{ route('packages') }}): harga tahun pertama, isi paket, dan biaya perpanjangan.
- [Katalog desain]({{ route('catalog.index') }}): template yang bisa dipilih beserta demo langsung.
- [Portofolio]({{ route('portfolio') }}): website yang sudah dikerjakan.
- [FAQ]({{ route('faq') }}): lama pengerjaan, bahan, pembayaran, dan perubahan isi.
- [Pesan website]({{ route('order.create') }}): formulir pesanan.
- [Kontak]({{ route('contact') }}): WhatsApp dan email.
- [Jurnal]({{ route('journal.index') }}): artikel seputar website usaha.
