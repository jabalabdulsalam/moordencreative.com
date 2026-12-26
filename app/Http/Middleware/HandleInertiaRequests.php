<?php

namespace App\Http\Middleware;

use App\Services\SettingService;
use App\Services\TickerService;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'contact' => fn () => app(SettingService::class)->contact(),
            'services' => fn () => $this->services(),
            'ticker' => fn () => $request->routeIs('admin.*', 'dashboard', 'profile.*', 'security.*') ? null : app(TickerService::class)->data(),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /** @return list<array<string, mixed>> */
    private function services(): array
    {
        /** @var array<string, array<string, mixed>> $services */
        $services = config('layanan');
        $list = [];
        foreach ($services as $slug => $service) {
            $list[] = ['slug' => $slug, ...Arr::only($service, ['title', 'audience', 'icon', 'summary', 'text'])];
        }

        return $list;
    }
}
