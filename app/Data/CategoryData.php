<?php

namespace App\Data;

use App\Http\Requests\Admin\CategoryRequest;

final readonly class CategoryData
{
    public function __construct(
        public string $name,
        public string $slug,
    ) {}

    public static function fromRequest(CategoryRequest $request): self
    {
        return new self($request->string('name')->toString(), $request->string('slug')->toString());
    }
}
