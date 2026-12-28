<?php

namespace App\Http\Controllers\Admin;

use App\Data\PortfolioData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PortfolioRequest;
use App\Models\Portfolio;
use App\Services\PortfolioService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PortfolioController extends Controller
{
    public function __construct(private PortfolioService $portfolios) {}

    public function index(): Response
    {
        return Inertia::render('admin/portfolios/index', [
            'portfolios' => Portfolio::orderBy('sort_order')->latest('id')->get()
                ->map(fn (Portfolio $p) => [...$p->card(), 'has_consent' => $p->has_consent, 'is_visible' => $p->is_visible]),
            'industries' => config('portofolio.industries'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/portfolios/form', ['portfolio' => null, 'industries' => config('portofolio.industries')]);
    }

    public function store(PortfolioRequest $request): RedirectResponse
    {
        $this->portfolios->create(PortfolioData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Portofolio ditambahkan.']);

        return to_route('admin.portfolios.index');
    }

    public function edit(Portfolio $portfolio): Response
    {
        return Inertia::render('admin/portfolios/form', [
            'portfolio' => [...$portfolio->card(), 'has_consent' => $portfolio->has_consent, 'is_visible' => $portfolio->is_visible, 'sort_order' => $portfolio->sort_order],
            'industries' => config('portofolio.industries'),
        ]);
    }

    public function update(PortfolioRequest $request, Portfolio $portfolio): RedirectResponse
    {
        $this->portfolios->update($portfolio, PortfolioData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Portofolio diperbarui.']);

        return to_route('admin.portfolios.index');
    }

    public function destroy(Portfolio $portfolio): RedirectResponse
    {
        $this->portfolios->delete($portfolio);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Portofolio dihapus.']);

        return to_route('admin.portfolios.index');
    }
}
