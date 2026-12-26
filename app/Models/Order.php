<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Carbon\CarbonInterface;
use Database\Factories\OrderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property OrderStatus $status
 * @property list<string> $pages
 * @property CarbonInterface|null $consented_at
 * @property int|null $agreed_price
 * @property int|null $down_payment
 * @property CarbonInterface|null $down_payment_paid_at
 * @property int|null $final_payment
 * @property CarbonInterface|null $final_payment_paid_at
 */
#[Fillable([
    'number', 'status', 'category_id', 'template_id', 'package_id',
    'name', 'whatsapp', 'email', 'business_name', 'business_profile', 'goals',
    'pages', 'pages_note', 'domain', 'style_preferences', 'materials_url',
    'timeline', 'notes', 'consented_at', 'internal_notes',
    'agreed_price', 'down_payment', 'down_payment_paid_at', 'final_payment', 'final_payment_paid_at',
])]
class Order extends Model
{
    /** @use HasFactory<OrderFactory> */
    use HasFactory;

    protected $attributes = [
        'status' => 'baru',
    ];

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'pages' => 'array',
            'consented_at' => 'datetime',
            'agreed_price' => 'integer',
            'down_payment' => 'integer',
            'down_payment_paid_at' => 'date',
            'final_payment' => 'integer',
            'final_payment_paid_at' => 'date',
        ];
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsTo<Template, $this> */
    public function template(): BelongsTo
    {
        return $this->belongsTo(Template::class);
    }

    /** @return BelongsTo<Package, $this> */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function totalPaid(): int
    {
        return ($this->down_payment ?? 0) + ($this->final_payment ?? 0);
    }

    public function remainingBalance(): ?int
    {
        return $this->agreed_price === null ? null : $this->agreed_price - $this->totalPaid();
    }

    public function paymentStatus(): string
    {
        return match (true) {
            $this->agreed_price === null => 'belum disepakati',
            $this->remainingBalance() <= 0 => 'lunas',
            $this->totalPaid() > 0 => 'uang muka',
            default => 'belum bayar',
        };
    }
}
