<?php

namespace App\Http\Controllers\Admin;

use App\Data\PackageData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PackageRequest;
use App\Models\Package;
use App\Services\PackageService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PackageController extends Controller
{
    public function __construct(private PackageService $packages) {}

    public function index(): Response
    {
        return Inertia::render('admin/packages/index', [
            'packages' => Package::orderBy('sort_order')->orderBy('price')->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/packages/form', ['package' => null]);
    }

    public function store(PackageRequest $request): RedirectResponse
    {
        $this->packages->create(PackageData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Paket ditambahkan.']);

        return to_route('admin.packages.index');
    }

    public function edit(Package $package): Response
    {
        return Inertia::render('admin/packages/form', ['package' => $package]);
    }

    public function update(PackageRequest $request, Package $package): RedirectResponse
    {
        $this->packages->update($package, PackageData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Paket diperbarui.']);

        return to_route('admin.packages.index');
    }

    public function destroy(Package $package): RedirectResponse
    {
        $this->packages->delete($package);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Paket dihapus.']);

        return to_route('admin.packages.index');
    }
}
