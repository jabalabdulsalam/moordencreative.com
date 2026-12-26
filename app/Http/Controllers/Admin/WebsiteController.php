<?php

namespace App\Http\Controllers\Admin;

use App\Data\WebsiteData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\WebsiteRequest;
use App\Models\Client;
use App\Models\Website;
use App\Services\ClientService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class WebsiteController extends Controller
{
    public function __construct(private ClientService $clients) {}

    public function store(WebsiteRequest $request, Client $client): RedirectResponse
    {
        $this->clients->addWebsite($client, WebsiteData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Website ditambahkan.']);

        return to_route('admin.clients.edit', $client);
    }

    public function update(WebsiteRequest $request, Website $website): RedirectResponse
    {
        $this->clients->updateWebsite($website, WebsiteData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Website diperbarui.']);

        return to_route('admin.clients.edit', $website->client_id);
    }

    public function destroy(Website $website): RedirectResponse
    {
        $this->clients->deleteWebsite($website);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Website dihapus.']);

        return to_route('admin.clients.edit', $website->client_id);
    }
}
