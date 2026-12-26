<?php

namespace App\Data;

use App\Enums\OrderStatus;
use App\Http\Requests\Admin\OrderUpdateRequest;

final readonly class OrderUpdateData
{
    public function __construct(
        public OrderStatus $status,
        public ?int $agreedPrice,
        public ?int $downPayment,
        public ?string $downPaymentPaidAt,
        public ?int $finalPayment,
        public ?string $finalPaymentPaidAt,
        public ?string $internalNotes,
    ) {}

    public static function fromRequest(OrderUpdateRequest $request): self
    {
        $int = fn (string $key): ?int => $request->filled($key) ? $request->integer($key) : null;
        $str = fn (string $key): ?string => $request->filled($key) ? $request->string($key)->trim()->toString() : null;

        return new self(
            status: $request->enum('status', OrderStatus::class) ?? OrderStatus::Baru,
            agreedPrice: $int('agreed_price'),
            downPayment: $int('down_payment'),
            downPaymentPaidAt: $str('down_payment_paid_at'),
            finalPayment: $int('final_payment'),
            finalPaymentPaidAt: $str('final_payment_paid_at'),
            internalNotes: $str('internal_notes'),
        );
    }

    /** @return array<string, mixed> */
    public function attributes(): array
    {
        return [
            'status' => $this->status,
            'agreed_price' => $this->agreedPrice,
            'down_payment' => $this->downPayment,
            'down_payment_paid_at' => $this->downPaymentPaidAt,
            'final_payment' => $this->finalPayment,
            'final_payment_paid_at' => $this->finalPaymentPaidAt,
            'internal_notes' => $this->internalNotes,
        ];
    }
}
