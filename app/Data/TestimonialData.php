<?php

namespace App\Data;

use App\Http\Requests\Admin\TestimonialRequest;
use Illuminate\Http\UploadedFile;

final readonly class TestimonialData
{
    public function __construct(
        public string $clientName,
        public ?string $businessName,
        public string $websiteUrl,
        public ?string $industry,
        public ?string $description,
        public ?string $quote,
        public ?int $rating,
        public bool $hasConsent,
        public bool $isVisible,
        public int $sortOrder,
        public ?UploadedFile $photo,
        public ?UploadedFile $screenshot,
    ) {}

    public static function fromRequest(TestimonialRequest $request): self
    {
        $photo = $request->file('photo');
        $screenshot = $request->file('screenshot');

        return new self(
            clientName: $request->string('client_name')->trim()->toString(),
            businessName: $request->filled('business_name') ? $request->string('business_name')->trim()->toString() : null,
            websiteUrl: $request->string('website_url')->trim()->toString(),
            industry: $request->filled('industry') ? $request->string('industry')->toString() : null,
            description: $request->filled('description') ? $request->string('description')->trim()->toString() : null,
            quote: $request->filled('quote') ? $request->string('quote')->trim()->toString() : null,
            rating: $request->filled('rating') ? $request->integer('rating') : null,
            hasConsent: $request->boolean('has_consent'),
            isVisible: $request->boolean('is_visible'),
            sortOrder: $request->integer('sort_order'),
            photo: $photo instanceof UploadedFile ? $photo : null,
            screenshot: $screenshot instanceof UploadedFile ? $screenshot : null,
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'client_name' => $this->clientName,
            'business_name' => $this->businessName,
            'website_url' => $this->websiteUrl,
            'industry' => $this->industry,
            'description' => $this->description,
            'quote' => $this->quote,
            'rating' => $this->rating,
            'has_consent' => $this->hasConsent,
            'is_visible' => $this->isVisible,
            'sort_order' => $this->sortOrder,
        ];
    }
}
