<?php

namespace App\Data;

use App\Http\Requests\Admin\FaqRequest;

final readonly class FaqData
{
    public function __construct(
        public string $question,
        public string $answer,
        public int $sortOrder,
    ) {}

    public static function fromRequest(FaqRequest $request): self
    {
        return new self(
            $request->string('question')->trim()->toString(),
            $request->string('answer')->trim()->toString(),
            $request->integer('sort_order'),
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return ['question' => $this->question, 'answer' => $this->answer, 'sort_order' => $this->sortOrder];
    }
}
