<?php

namespace App\Services;

use App\Data\OrderData;
use App\Data\OrderUpdateData;
use App\Enums\OrderStatus;
use App\Mail\NewOrderMail;
use App\Models\Order;
use Carbon\Carbon;
use Carbon\CarbonInterface;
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

    /** @return array{outstanding: int, outstanding_orders: int, received_this_month: int} */
    public function moneySummary(): array
    {
        // shortcut: menghitung sisa tagihan di PHP, pindah ke SQL bila pesanan sudah ribuan
        $balances = Order::whereNotNull('agreed_price')
            ->where('status', '!=', OrderStatus::Batal)
            ->get(['agreed_price', 'down_payment', 'final_payment'])
            ->map(fn (Order $order) => max(0, $order->remainingBalance()));
        $outstanding = $balances->sum();

        // Batas setengah terbuka: SQLite menyimpan kolom date sebagai "Y-m-d 00:00:00", jadi whereBetween s.d. tanggal 31 melewatkan tanggal 31.
        $inMonth = fn (string $column) => fn (Builder $q) => $q
            ->where($column, '>=', now()->startOfMonth()->toDateString())
            ->where($column, '<', now()->startOfMonth()->addMonth()->toDateString());

        return [
            'outstanding' => (int) $outstanding,
            'outstanding_orders' => $balances->filter()->count(),
            'received_this_month' => (int) Order::where($inMonth('down_payment_paid_at'))->sum('down_payment')
                + (int) Order::where($inMonth('final_payment_paid_at'))->sum('final_payment'),
        ];
    }

    /**
     * Angka kartu statistik dan seri arus kas untuk Ringkasan admin.
     *
     * @return array{
     *     received: array{current: int, previous: int, change: float|null, series: list<array{label: string, value: int}>},
     *     orders: array{current: int, previous: int, change: float|null, series: list<array{label: string, value: int}>},
     *     oldest_new_days: int|null,
     *     cashflow: array<'30d'|'90d'|'1y', list<array{label: string, down_payment: int, final_payment: int}>>,
     * }
     */
    public function dashboardStats(): array
    {
        $today = today();
        $yearStart = $today->copy()->startOfMonth()->subMonths(11);

        // shortcut: dikelompokkan di PHP, pindah ke SQL bila pesanan ribuan
        $payments = [];
        $from = $yearStart->toDateString();
        $until = $today->copy()->startOfMonth()->addMonth()->toDateString();
        Order::where(fn (Builder $q) => $q
            ->where(fn (Builder $q) => $q->where('down_payment_paid_at', '>=', $from)->where('down_payment_paid_at', '<', $until))
            ->orWhere(fn (Builder $q) => $q->where('final_payment_paid_at', '>=', $from)->where('final_payment_paid_at', '<', $until)))
            ->get(['down_payment', 'down_payment_paid_at', 'final_payment', 'final_payment_paid_at'])
            ->each(function (Order $order) use (&$payments, $yearStart, $until) {
                foreach (['down_payment', 'final_payment'] as $field) {
                    $paidAt = $order->{$field.'_paid_at'};
                    if ($paidAt && $paidAt->gte($yearStart) && $paidAt->toDateString() < $until) {
                        $payments[] = [$paidAt, $field, (int) $order->{$field}];
                    }
                }
            });

        $cashflow = [
            '30d' => $this->cashflowSeries($payments, 30, 'day', fn (CarbonInterface $d) => $d->toDateString()),
            '90d' => $this->cashflowSeries($payments, 13, 'week', fn (CarbonInterface $d) => $d->copy()->startOfWeek(CarbonInterface::MONDAY)->toDateString()),
            '1y' => $this->cashflowSeries($payments, 12, 'month', fn (CarbonInterface $d) => $d->copy()->startOfMonth()->toDateString()),
        ];

        $received = array_map(fn (array $m) => ['label' => $m['label'], 'value' => $m['down_payment'] + $m['final_payment']], array_slice($cashflow['1y'], -6));

        $created = Order::where('created_at', '>=', $today->copy()->startOfMonth()->subMonths(5))
            ->pluck('created_at')
            ->countBy(fn (CarbonInterface $d) => $d->copy()->startOfMonth()->toDateString());
        $orders = array_map(fn (array $m) => ['label' => $m['label'], 'value' => (int) ($created[$m['label']] ?? 0)], $received);

        $oldestNew = Order::where('status', OrderStatus::Baru)->min('created_at');

        return [
            'received' => $this->trend($received),
            'orders' => $this->trend($orders),
            'oldest_new_days' => $oldestNew === null ? null : (int) Carbon::parse($oldestNew)->startOfDay()->diffInDays($today),
            'cashflow' => $cashflow,
        ];
    }

    /**
     * @param  list<array{0: CarbonInterface, 1: 'down_payment'|'final_payment', 2: int}>  $payments
     * @param  'day'|'week'|'month'  $unit
     * @param  callable(CarbonInterface): string  $key
     * @return list<array{label: string, down_payment: int, final_payment: int}>
     */
    private function cashflowSeries(array $payments, int $count, string $unit, callable $key): array
    {
        $today = today();
        $start = match ($unit) {
            'day' => $today,
            'week' => $today->startOfWeek(CarbonInterface::MONDAY),
            'month' => $today->startOfMonth(),
        };
        $totals = [];
        foreach ($payments as [$date, $field, $amount]) {
            $k = $key($date);
            $totals[$k][$field] = ($totals[$k][$field] ?? 0) + $amount;
        }
        $series = [];
        for ($i = $count - 1; $i >= 0; $i--) {
            $label = $start->copy()->sub($unit, $i)->toDateString();
            $series[] = [
                'label' => $label,
                'down_payment' => $totals[$label]['down_payment'] ?? 0,
                'final_payment' => $totals[$label]['final_payment'] ?? 0,
            ];
        }

        return $series;
    }

    /**
     * @param  list<array{label: string, value: int}>  $series
     * @return array{current: int, previous: int, change: float|null, series: list<array{label: string, value: int}>}
     */
    private function trend(array $series): array
    {
        [$previous, $current] = [$series[4]['value'], $series[5]['value']];

        return [
            'current' => $current,
            'previous' => $previous,
            // Bulan lalu 0: persentase tidak bermakna, tampilan memakai label "baru".
            'change' => $previous > 0 ? round(($current - $previous) / $previous * 100, 1) : null,
            'series' => $series,
        ];
    }
}
