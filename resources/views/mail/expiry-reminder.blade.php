<x-mail::message>
# Masa aktif {{ $label }} segera habis

Halo {{ $website->client->name }},

Masa aktif {{ $label }} untuk **{{ $website->domain }}** akan habis pada **{{ $expiresAt?->translatedFormat('d F Y') }}** ({{ $daysLeft }} hari lagi).

Agar website tetap bisa dibuka, silakan hubungi kami untuk perpanjangan sebelum tanggal tersebut.

Terima kasih,<br>
{{ config('app.name') }}
</x-mail::message>
