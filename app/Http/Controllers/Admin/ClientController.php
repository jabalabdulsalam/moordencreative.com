<?php

namespace App\Http\Controllers\Admin;

use App\Data\ClientData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ClientImportRequest;
use App\Http\Requests\Admin\ClientRequest;
use App\Models\Client;
use App\Services\ClientImportService;
use App\Services\ClientService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function __construct(private ClientService $clients) {}

    public function index(Request $request): Response
    {
        $term = $request->filled('q') ? $request->string('q')->trim()->toString() : null;

        return Inertia::render('admin/clients/index', [
            'filters' => ['q' => $term],
            'clients' => $this->clients->search($term),
            'columns' => ClientImportService::COLUMNS,
            'importReport' => $request->session()->get('import'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/clients/form', ['client' => null]);
    }

    public function store(ClientRequest $request): RedirectResponse
    {
        $client = $this->clients->create(ClientData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Klien ditambahkan. Tambahkan websitenya di bawah.']);

        return to_route('admin.clients.edit', $client);
    }

    public function edit(Client $client): Response
    {
        return Inertia::render('admin/clients/form', [
            'client' => $client->load(['websites' => fn ($q) => $q->orderBy('domain')]),
        ]);
    }

    public function update(ClientRequest $request, Client $client): RedirectResponse
    {
        $this->clients->update($client, ClientData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Data klien diperbarui.']);

        return to_route('admin.clients.edit', $client);
    }

    public function destroy(Client $client): RedirectResponse
    {
        $this->clients->delete($client);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Klien dihapus.']);

        return to_route('admin.clients.index');
    }

    public function import(ClientImportRequest $request, ClientImportService $importer): RedirectResponse
    {
        $report = $importer->import((string) $request->file('file')?->getRealPath());

        return to_route('admin.clients.index')->with('import', $report);
    }
}
