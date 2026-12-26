<?php

namespace App\Services;

use App\Data\SettingsData;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class SettingService
{
    private const CACHE_KEY = 'settings';

    /** @return array{whatsapp: string|null, email: string|null, hours: string|null, address: string|null} */
    public function contact(): array
    {
        $settings = $this->all();

        return [
            'whatsapp' => $settings['whatsapp'] ?? config('app.contact.whatsapp'),
            'email' => $settings['contact_email'] ?? config('app.contact.email'),
            'hours' => $settings['hours'] ?? config('app.contact.hours'),
            'address' => $settings['address'] ?? config('app.contact.address'),
        ];
    }

    public function promoText(): ?string
    {
        return $this->all()['promo_text'] ?? null;
    }

    public function notificationEmail(): ?string
    {
        return $this->all()['notification_email'] ?? config('app.order_notification_email');
    }

    public function update(SettingsData $data): void
    {
        foreach ($data->values() as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget(self::CACHE_KEY);
    }

    /** @return array<string, string|null> */
    private function all(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, fn () => Setting::pluck('value', 'key')->all());
    }
}
