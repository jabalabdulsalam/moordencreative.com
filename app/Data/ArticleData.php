<?php

namespace App\Data;

use App\Http\Requests\Admin\ArticleRequest;
use Illuminate\Http\UploadedFile;

final readonly class ArticleData
{
    public function __construct(
        public string $title,
        public string $slug,
        public ?string $category,
        public string $excerpt,
        public string $body,
        public ?string $publishedAt,
        public ?UploadedFile $cover,
    ) {}

    public static function fromRequest(ArticleRequest $request): self
    {
        $cover = $request->file('cover');

        return new self(
            title: $request->string('title')->trim()->toString(),
            slug: $request->string('slug')->toString(),
            category: $request->filled('category') ? $request->string('category')->trim()->toString() : null,
            excerpt: $request->string('excerpt')->trim()->toString(),
            body: $request->string('body')->toString(),
            publishedAt: $request->filled('published_at') ? $request->string('published_at')->toString() : null,
            cover: $cover instanceof UploadedFile ? $cover : null,
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'title' => $this->title,
            'slug' => $this->slug,
            'category' => $this->category,
            'excerpt' => $this->excerpt,
            'body' => $this->body,
            'published_at' => $this->publishedAt,
        ];
    }
}
