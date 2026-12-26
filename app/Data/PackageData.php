<?php

namespace App\Data;

use App\Http\Requests\Admin\PackageRequest;

final readonly class PackageData
{
    /** @param list<string> $features */
    public function __construct(
        public string $name,
        public ?string $tagline,
        public string $slug,
        public ?int $price,
        public bool $isStartingPrice,
        public array $features,
        public ?string $duration,
        public ?int $revisions,
        public ?int $renewalFee,
        public ?int $changeFee,
        public bool $isVisible,
        public bool $isPopular,
        public int $sortOrder,
    ) {}

    public static function fromRequest(PackageRequest $request): self
    {
        /** @var list<string> $features */
        $features = $request->validated('features');

        return new self(
            name: $request->string('name')->toString(),
            tagline: $request->filled('tagline') ? $request->string('tagline')->trim()->toString() : null,
            slug: $request->string('slug')->toString(),
            price: $request->filled('price') ? $request->integer('price') : null,
            isStartingPrice: $request->boolean('is_starting_price'),
            features: $features,
            duration: $request->filled('duration') ? $request->string('duration')->toString() : null,
            revisions: $request->filled('revisions') ? $request->integer('revisions') : null,
            renewalFee: $request->filled('renewal_fee') ? $request->integer('renewal_fee') : null,
            changeFee: $request->filled('change_fee') ? $request->integer('change_fee') : null,
            isVisible: $request->boolean('is_visible'),
            isPopular: $request->boolean('is_popular'),
            sortOrder: $request->integer('sort_order'),
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'name' => $this->name,
            'tagline' => $this->tagline,
            'slug' => $this->slug,
            'price' => $this->price,
            'is_starting_price' => $this->isStartingPrice,
            'features' => $this->features,
            'duration' => $this->duration,
            'revisions' => $this->revisions,
            'renewal_fee' => $this->renewalFee,
            'change_fee' => $this->changeFee,
            'is_visible' => $this->isVisible,
            'is_popular' => $this->isPopular,
            'sort_order' => $this->sortOrder,
        ];
    }
}
