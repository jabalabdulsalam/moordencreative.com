<?php

namespace App\Data;

use App\Http\Requests\Admin\TemplateRequest;
use Illuminate\Http\UploadedFile;

final readonly class TemplateData
{
    public function __construct(
        public int $categoryId,
        public string $name,
        public string $slug,
        public ?string $description,
        public bool $isVisible,
        public bool $isFeatured,
        public ?UploadedFile $preview,
        public ?UploadedFile $demo,
    ) {}

    public static function fromRequest(TemplateRequest $request): self
    {
        $preview = $request->file('preview');
        $demo = $request->file('demo');

        return new self(
            categoryId: $request->integer('category_id'),
            name: $request->string('name')->toString(),
            slug: $request->string('slug')->toString(),
            description: $request->filled('description') ? $request->string('description')->toString() : null,
            isVisible: $request->boolean('is_visible'),
            isFeatured: $request->boolean('is_featured'),
            preview: $preview instanceof UploadedFile ? $preview : null,
            demo: $demo instanceof UploadedFile ? $demo : null,
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'category_id' => $this->categoryId,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'is_visible' => $this->isVisible,
            'is_featured' => $this->isFeatured,
        ];
    }
}
