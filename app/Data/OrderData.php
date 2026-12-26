<?php

namespace App\Data;

use App\Http\Requests\OrderRequest;

final readonly class OrderData
{
    /** @param list<string> $pages */
    public function __construct(
        public string $name,
        public string $whatsapp,
        public string $email,
        public string $businessName,
        public int $categoryId,
        public ?int $templateId,
        public ?int $packageId,
        public string $businessProfile,
        public string $goals,
        public array $pages,
        public ?string $pagesNote,
        public ?string $domain,
        public ?string $stylePreferences,
        public ?string $materialsUrl,
        public ?string $timeline,
        public ?string $notes,
    ) {}

    public static function fromRequest(OrderRequest $request): self
    {
        $optional = fn (string $key): ?string => $request->filled($key) ? $request->string($key)->trim()->toString() : null;
        /** @var list<string> $pages */
        $pages = array_values(array_unique($request->validated('pages')));

        return new self(
            name: $request->string('name')->trim()->toString(),
            whatsapp: $request->string('whatsapp')->toString(),
            email: $request->string('email')->trim()->lower()->toString(),
            businessName: $request->string('business_name')->trim()->toString(),
            categoryId: $request->integer('category_id'),
            templateId: $request->filled('template_id') ? $request->integer('template_id') : null,
            packageId: $request->filled('package_id') ? $request->integer('package_id') : null,
            businessProfile: $request->string('business_profile')->trim()->toString(),
            goals: $request->string('goals')->trim()->toString(),
            pages: $pages,
            pagesNote: $optional('pages_note'),
            domain: $optional('domain'),
            stylePreferences: $optional('style_preferences'),
            materialsUrl: $optional('materials_url'),
            timeline: $optional('timeline'),
            notes: $optional('notes'),
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'name' => $this->name,
            'whatsapp' => $this->whatsapp,
            'email' => $this->email,
            'business_name' => $this->businessName,
            'category_id' => $this->categoryId,
            'template_id' => $this->templateId,
            'package_id' => $this->packageId,
            'business_profile' => $this->businessProfile,
            'goals' => $this->goals,
            'pages' => $this->pages,
            'pages_note' => $this->pagesNote,
            'domain' => $this->domain,
            'style_preferences' => $this->stylePreferences,
            'materials_url' => $this->materialsUrl,
            'timeline' => $this->timeline,
            'notes' => $this->notes,
        ];
    }
}
