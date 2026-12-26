<?php

namespace App\Services;

use App\Data\OrderData;
use App\Data\OrderUpdateData;
use App\Enums\OrderStatus;
use App\Mail\NewOrderMail;
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class OrderService
{
    public function __construct(private SettingService $settings) {}

    public function create(OrderData $data): Order
    {
        $order = DB::transaction(function () use ($data) {
            $order = Order::create([...$data->attributes(), 'number' => (string) Str::ulid(), 'consented_at' => now()]);
            $order->update(['number' => sprintf('MC-%s-%04d', $order->created_at?->format('ymd'), $order->id)]);

            return $order;
        });

        Cache::forget('ticker-activity');

        // Email gagal tidak boleh membatalkan pesanan yang sudah tersimpan.
        try {
            Mail::to($this->settings->notificationEmail())->send(new NewOrderMail($order));
        } catch (Throwable $e) {
            report($e);
        }

        return $order;
    }

    /** @return LengthAwarePaginator<int, Order> */
    public function search(?string $term, ?OrderStatus $status): LengthAwarePaginator
    {
        return Order::query()
            ->when($status, fn (Builder $q) => $q->where('status', $status))
            ->when($term, fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->where('number', 'like', "%{$term}%")
                ->orWhere('name', 'like', "%{$term}%")
                ->orWhere('business_name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%")
                ->when(preg_replace('/\D/', '', $term), fn (Builder $q, string $digits) => $q->orWhere('whatsapp', 'like', "%{$digits}%"))))
            ->latest('id')
            ->paginate(20)
            ->withQueryString();
    }

    public function update(Order $order, OrderUpdateData $data): Order
    {
        $order->update($data->attributes());

        return $order;
    }

    /** @return array<string, int> */
    public function countsByStatus(): array
    {
        $counts = Order::toBase()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return collect(OrderStatus::cases())->mapWithKeys(fn (OrderStatus $s) => [$s->value => (int) ($counts[$s->value] ?? 0)])->all();
    }

    /** @return array{outstanding: int, received_this_month: int} */
    public function moneySummary(): array
    {
        // shortcut: menghitung sisa tagihan di PHP, pindah ke SQL bila pesanan sudah ribuan
        $outstanding = Order::whereNotNull('agreed_price')
            ->where('status', '!=', OrderStatus::Batal)
            ->get(['agreed_price', 'down_payment', 'final_payment'])
            ->sum(fn (Order $order) => max(0, $order->remainingBalance()));

        $month = [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()];

        return [
            'outstanding' => (int) $outstanding,
            'received_this_month' => (int) Order::whereBetween('down_payment_paid_at', $month)->sum('down_payment')
                + (int) Order::whereBetween('final_payment_paid_at', $month)->sum('final_payment'),
        ];
    }
}
