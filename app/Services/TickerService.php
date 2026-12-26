<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Cache;

class TickerService
{
    public function __construct(private SettingService $settings) {}

    /**
     * Isi ticker: teks promo dari admin + aktivitas pesanan asli 7 hari terakhir.
     * Nama dan kontak pemesan sengaja tidak ikut, hanya kategori dan waktunya.
     *
     * @return array{promo: string|null, activity: list<array{category: string, at: string}>}
     */
    public function data(): array
    {
        $activity = Cache::remember('ticker-activity', now()->addMinutes(10), fn () => Order::with('category:id,name')
            ->where('created_at', '>=', now()->subDays(7))
            ->latest('id')
            ->limit(8)
            ->get(['id', 'category_id', 'created_at'])
            ->map(fn (Order $order) => [
                'category' => $order->category->name ?? 'umum',
                'at' => (string) $order->created_at?->toIso8601String(),
            ])
            ->values()
            ->all());

        return ['promo' => $this->settings->promoText(), 'activity' => array_values($activity)];
    }
}
