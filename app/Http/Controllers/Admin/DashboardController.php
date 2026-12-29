<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\ClientService;
use App\Services\OrderService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(OrderService $orders, ClientService $clients): Response
    {
        return Inertia::render('dashboard', [
            'counts' => $orders->countsByStatus(),
            'money' => $orders->moneySummary(),
            'stats' => $orders->dashboardStats(),
            'expiring' => $clients->expiringWebsites(),
            'latest' => Order::latest('id')->limit(5)->get(['id', 'number', 'name', 'business_name', 'status', 'created_at']),
        ]);
    }
}
