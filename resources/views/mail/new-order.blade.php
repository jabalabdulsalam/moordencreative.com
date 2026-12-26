<x-mail::message>
# Pesanan baru {{ $order->number }}

**{{ $order->name }}** dari **{{ $order->business_name }}** mengirim pesanan.

<x-mail::table>
| Isian | Jawaban |
| :--- | :--- |
| WhatsApp | +{{ $order->whatsapp }} |
| Email | {{ $order->email }} |
| Kategori | {{ $order->category?->name ?? '-' }} |
| Demo | {{ $order->template?->name ?? 'Belum memilih' }} |
| Paket | {{ $order->package?->name ?? '-' }} |
| Halaman | {{ implode(', ', $order->pages) }} |
| Domain | {{ $order->domain ?? '-' }} |
| Target waktu | {{ $order->timeline ?? '-' }} |
</x-mail::table>

**Profil usaha dan target pengunjung**
{{ $order->business_profile }}

**Tujuan website**
{{ $order->goals }}

<x-mail::button :url="route('dashboard')">
Buka dashboard
</x-mail::button>
</x-mail::message>
