<?php

namespace App\Http\Controllers\Admin;

use App\Data\SettingsData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingsRequest;
use App\Services\CatalogService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(private SettingService $settings) {}

    public function edit(CatalogService $catalog): Response
    {
        return Inertia::render('admin/settings', [
            'settings' => [
                ...$this->settings->contact(),
                'notification_email' => $this->settings->notificationEmail(),
                'promo_text' => $this->settings->promoText(),
            ],
            'faqs' => $catalog->faqs(),
        ]);
    }

    public function update(SettingsRequest $request): RedirectResponse
    {
        $this->settings->update(SettingsData::fromRequest($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan disimpan.']);

        return to_route('admin.settings.edit');
    }
}
