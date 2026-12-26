<?php

namespace App\Data;

use App\Http\Requests\Admin\ClientRequest;

final readonly class ClientData
{
    public function __construct(
        public string $name,
        public ?string $email,
        public ?string $whatsapp,
        public ?string $notes,
    ) {}

    public static function fromRequest(ClientRequest $request): self
    {
        $value = fn (string $key): ?string => $request->filled($key) ? $request->string($key)->trim()->toString() : null;

        return new self($request->string('name')->trim()->toString(), $value('email'), $value('whatsapp'), $value('notes'));
    }

    /** @return array<string, string|null> */
    public function attributes(): array
    {
        return ['name' => $this->name, 'email' => $this->email ? strtolower($this->email) : null, 'whatsapp' => $this->whatsapp, 'notes' => $this->notes];
    }
}
