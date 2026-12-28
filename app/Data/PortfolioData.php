<?php

namespace App\Data;

use App\Http\Requests\Admin\PortfolioRequest;
use Illuminate\Http\UploadedFile;

final readonly class PortfolioData
{
    public function __construct(
        public string $name,
        public string $websiteUrl,
        public ?string $industry,
        public ?string $description,
        public bool $hasConsent,
        public bool $isVisible,
        public int $sortOrder,
        public ?UploadedFile $screenshot,
    ) {}

    public static function fromRequest(PortfolioRequest $request): self
    {
        $screenshot = $request->file('screenshot');

        return new self(
            name: $request->string('name')->trim()->toString(),
            websiteUrl: $request->string('website_url')->trim()->toString(),
            industry: $request->filled('industry') ? $request->string('industry')->toString() : null,
            description: $request->filled('description') ? $request->string('description')->trim()->toString() : null,
            hasConsent: $request->boolean('has_consent'),
            isVisible: $request->boolean('is_visible'),
            sortOrder: $request->integer('sort_order'),
            screenshot: $screenshot instanceof UploadedFile ? $screenshot : null,
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'name' => $this->name,
            'website_url' => $this->websiteUrl,
            'industry' => $this->industry,
            'description' => $this->description,
            'has_consent' => $this->hasConsent,
            'is_visible' => $this->isVisible,
            'sort_order' => $this->sortOrder,
        ];
    }
}
