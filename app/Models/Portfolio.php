<?php

namespace App\Models;

use Database\Factories\PortfolioFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Fillable(['name', 'website_url', 'industry', 'description', 'screenshot_path', 'has_consent', 'is_visible', 'sort_order'])]
class Portfolio extends Model
{
    /** @use HasFactory<PortfolioFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'has_consent' => 'boolean',
            'is_visible' => 'boolean',
        ];
    }

    /** @param Builder<Portfolio> $query */
    public function scopePublished(Builder $query): void
    {
        $query->where('has_consent', true)->where('is_visible', true);
    }

    /** @return array{id: int, name: string, website_url: string, website_label: string, industry: string|null, description: string|null, screenshot_url: string|null} */
    public function card(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'website_url' => $this->website_url,
            'website_label' => (string) preg_replace('#^https?://(www\.)?|/$#', '', $this->website_url),
            'industry' => $this->industry,
            'description' => $this->description,
            'screenshot_url' => $this->screenshot_path ? Storage::disk('public')->url($this->screenshot_path) : null,
        ];
    }
}
