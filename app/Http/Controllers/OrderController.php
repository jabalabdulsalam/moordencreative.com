<?php

namespace App\Http\Controllers;

use App\Data\OrderData;
use App\Http\Requests\OrderRequest;
use App\Models\Package;
use App\Models\Template;
use App\Services\CatalogService;
use App\Services\DomainService;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(private CatalogService $catalog, private OrderService $orders) {}

    public function create(Request $request, DomainService $domains): Response
    {
        $templates = $this->catalog->templates();
        $packages = $this->catalog->packages();
        $template = $templates->firstWhere('slug', $request->query('template'));

        return Inertia::render('public/order', [
            'meta' => [
                'title' => 'Formulir Pesanan | Pesan Jasa Pembuatan Website Online',
                'description' => 'Isi formulir pesanan website. Setelah terkirim, Anda mendapat nomor pesanan dan bisa melanjutkan obrolan lewat WhatsApp.',
            ],
            'categories' => $this->catalog->categories(),
            'templates' => $templates->map(fn (Template $t) => [...$t->only('id', 'name', 'category_id'), 'preview_url' => $t->previewUrl()]),
            'packages' => $packages->map(fn (Package $p) => $p->only('id', 'name', 'price', 'is_starting_price', 'renewal_fee', 'duration', 'revisions')),
            'pageOptions' => OrderRequest::PAGE_OPTIONS,
            'defaults' => [
                'template_id' => $template?->id,
                'category_id' => $template?->category_id,
                'package_id' => $packages->firstWhere('slug', $request->query('paket'))?->id,
                'domain' => $domains->normalize($request->string('domain')->toString()),
            ],
            'startedAt' => Crypt::encryptString((string) now()->timestamp),
        ]);
    }

    public function store(OrderRequest $request): RedirectResponse
    {
        $order = $this->orders->create(OrderData::fromRequest($request));

        return redirect()->to(URL::signedRoute('order.sent', $order->number));
    }

    public function sent(string $number): Response
    {
        return Inertia::render('public/order-sent', [
            'meta' => ['title' => 'Pesanan Terkirim | Lanjutkan Konsultasi via WhatsApp', 'description' => 'Pesanan Anda sudah kami terima. Simpan nomor pesanan dan lanjutkan obrolan lewat WhatsApp.'],
            'number' => $number,
        ]);
    }
}
