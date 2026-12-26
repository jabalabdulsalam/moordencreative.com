<?php

namespace App\Data;

use App\Http\Requests\Admin\SettingsRequest;

final readonly class SettingsData
{
    public function __construct(
        public ?string $whatsapp,
        public ?string $notificationEmail,
        public ?string $contactEmail,
        public ?string $hours,
        public ?string $address,
        public ?string $promoText,
    ) {}

    public static function fromRequest(SettingsRequest $request): self
    {
        $value = fn (string $key): ?string => $request->filled($key) ? $request->string($key)->trim()->toString() : null;

        return new self($value('whatsapp'), $value('notification_email'), $value('contact_email'), $value('hours'), $value('address'), $value('promo_text'));
    }

    /** @return array<string, string|null> */
    public function values(): array
    {
        return [
            'whatsapp' => $this->whatsapp,
            'notification_email' => $this->notificationEmail,
            'contact_email' => $this->contactEmail,
            'hours' => $this->hours,
            'address' => $this->address,
            'promo_text' => $this->promoText,
        ];
    }
}
