<?php

namespace App\Models;

use Database\Factories\PackageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'tagline', 'slug', 'price', 'is_starting_price', 'features', 'duration', 'revisions', 'renewal_fee', 'change_fee', 'is_visible', 'is_popular', 'sort_order'])]
class Package extends Model
{
    /** @use HasFactory<PackageFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'is_starting_price' => 'boolean',
            'features' => 'array',
            'revisions' => 'integer',
            'renewal_fee' => 'integer',
            'change_fee' => 'integer',
            'is_visible' => 'boolean',
            'is_popular' => 'boolean',
        ];
    }
}
