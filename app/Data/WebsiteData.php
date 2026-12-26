<?php

namespace App\Data;

use App\Http\Requests\Admin\WebsiteRequest;

final readonly class WebsiteData
{
    public function __construct(
        public string $domain,
        public ?string $package,
        public ?string $domainExpiresAt,
        public ?string $hostingExpiresAt,
    ) {}

    public static function fromRequest(WebsiteRequest $request): self
    {
        $value = fn (string $key): ?string => $request->filled($key) ? $request->string($key)->trim()->toString() : null;

        return new self(strtolower($request->string('domain')->trim()->toString()), $value('package'), $value('domain_expires_at'), $value('hosting_expires_at'));
    }

    /** @return array<string, string|null> */
    public function attributes(): array
    {
        return [
            'domain' => $this->domain,
            'package' => $this->package,
            'domain_expires_at' => $this->domainExpiresAt,
            'hosting_expires_at' => $this->hostingExpiresAt,
        ];
    }
}
