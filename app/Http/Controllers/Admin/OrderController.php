<?php

namespace App\Http\Controllers\Admin;

use App\Data\OrderUpdateData;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OrderUpdateRequest;
use App\Models\Order;
use App\Services\OrderService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    public function index(Request $request): Response
    {
        $status = $request->enum('status', OrderStatus::class);
        $term = $request->filled('q') ? $request->string('q')->trim()->toString() : null;

        return Inertia::render('admin/orders/index', [
            'filters' => ['q' => $term, 'status' => $status?->value],
            'counts' => $this->orders->countsByStatus(),
            'orders' => $this->orders->search($term, $status)->through(fn (Order $o) => [
                'id' => $o->id,
                'number' => $o->number,
                'name' => $o->name,
                'business_name' => $o->business_name,
                'status' => $o->status->value,
                'payment_status' => $o->paymentStatus(),
                'created_at' => $o->created_at?->toIso8601String(),
            ]),
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load('category:id,name', 'template:id,name,slug', 'package:id,name');

        return Inertia::render('admin/orders/show', [
            'statuses' => array_column(OrderStatus::cases(), 'value'),
            'order' => [
                ...$order->only(
                    'id', 'number', 'name', 'whatsapp', 'email', 'business_name', 'business_profile', 'goals',
                    'pages', 'pages_note', 'domain', 'style_preferences', 'materials_url', 'timeline', 'notes',
                    'internal_notes', 'agreed_price', 'down_payment', 'final_payment',
                ),
                'status' => $order->status->value,
                'category' => $order->category?->name,
                'template' => $order->template?->name,
                'package' => $order->package?->name,
                'down_payment_paid_at' => $order->down_payment_paid_at?->toDateString(),
                'final_payment_paid_at' => $order->final_payment_paid_at?->toDateString(),
                'created_at' => $order->created_at?->toIso8601String(),
                'remaining_balance' => $order->remainingBalance(),
                'payment_status' => $order->paymentStatus(),
            ],
        ]);
    }

    public function invoice(Order $order, SettingService $settings): Response
    {
        abort_if($order->agreed_price === null, 404);

        return Inertia::render('admin/orders/invoice', [
            'contact' => $settings->contact(),
            'website' => parse_url((string) config('app.url'), PHP_URL_HOST),
            'order' => [
                ...$order->only('id', 'number', 'name', 'whatsapp', 'email', 'business_name', 'agreed_price', 'down_payment', 'final_payment'),
                'package' => $order->package?->only('name', 'tagline', 'features', 'duration', 'revisions', 'renewal_fee', 'change_fee'),
                'down_payment_paid_at' => $order->down_payment_paid_at?->toDateString(),
                'final_payment_paid_at' => $order->final_payment_paid_at?->toDateString(),
                'created_at' => $order->created_at?->toIso8601String(),
                'remaining_balance' => $order->remainingBalance(),
                'payment_status' => $order->paymentStatus(),
            ],
        ]);
    }

    public function update(OrderUpdateRequest $request, Order $order): RedirectResponse
    {
        $this->orders->update($order, OrderUpdateData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pesanan diperbarui.']);

        return to_route('admin.orders.show', $order);
    }
}
