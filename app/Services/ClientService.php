<?php

namespace App\Services;

use App\Data\ClientData;
use App\Data\WebsiteData;
use App\Models\Client;
use App\Models\Website;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ClientService
{
    /** @return Collection<int, Client> */
    public function search(?string $term): Collection
    {
        return Client::with(['websites' => fn ($q) => $q->orderBy('domain')])
            ->when($term, fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->where('name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%")
                ->orWhereRelation('websites', 'domain', 'like', "%{$term}%")))
            ->orderBy('name')
            ->get();
    }

    public function create(ClientData $data): Client
    {
        return Client::create($data->attributes());
    }

    public function update(Client $client, ClientData $data): Client
    {
        $client->update($data->attributes());

        return $client;
    }

    public function delete(Client $client): void
    {
        $client->delete();
    }

    public function addWebsite(Client $client, WebsiteData $data): Website
    {
        return $client->websites()->create($data->attributes());
    }

    public function updateWebsite(Website $website, WebsiteData $data): Website
    {
        $website->update($data->attributes());

        return $website;
    }

    public function deleteWebsite(Website $website): void
    {
        $website->delete();
    }

    /** @return list<array{website_id: int, client_id: int, client_name: string, domain: string, kind: string, expires_at: string}> */
    public function expiringWebsites(int $days = 30): array
    {
        $until = today()->addDays($days);

        return array_values(Website::with('client:id,name')
            // Yang sudah lewat tenggat ikut tampil sampai tanggalnya diperbarui.
            ->where(fn (Builder $q) => $q->whereDate('domain_expires_at', '<=', $until)->orWhereDate('hosting_expires_at', '<=', $until))
            ->get()
            ->flatMap(fn (Website $website) => collect(['domain' => $website->domain_expires_at, 'hosting' => $website->hosting_expires_at])
                ->filter(fn (?CarbonInterface $date) => $date !== null && $date->lte($until))
                ->map(fn ($date, $kind) => [
                    'website_id' => $website->id,
                    'client_id' => $website->client_id,
                    'client_name' => $website->client->name,
                    'domain' => $website->domain,
                    'kind' => $kind,
                    'expires_at' => $date->toDateString(),
                ])
                ->values())
            ->sortBy('expires_at')
            ->all());
    }
}
