<?php

namespace App\Models;

use Database\Factories\TestimonialFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Fillable(['client_name', 'business_name', 'website_url', 'industry', 'description', 'quote', 'rating', 'photo_path', 'screenshot_path', 'has_consent', 'is_visible', 'sort_order'])]
class Testimonial extends Model
{
    /** @use HasFactory<TestimonialFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'has_consent' => 'boolean',
            'is_visible' => 'boolean',
        ];
    }

    /** Hanya testimoni yang diizinkan klien dan diatur tampil. */
    /** @param Builder<Testimonial> $query */
    public function scopePublished(Builder $query): void
    {
        $query->where('has_consent', true)->where('is_visible', true);
    }

    /** @return array{id: int, client_name: string, business_name: string|null, website_url: string, website_label: string, industry: string|null, description: string|null, quote: string|null, rating: int|null, photo_url: string|null, screenshot_url: string|null} */
    public function card(): array
    {
        return [
            'id' => $this->id,
            'client_name' => $this->client_name,
            'business_name' => $this->business_name,
            'website_url' => $this->website_url,
            'website_label' => (string) preg_replace('#^https?://(www\.)?|/$#', '', $this->website_url),
            'industry' => $this->industry,
            'description' => $this->description,
            'quote' => $this->quote,
            'rating' => $this->rating,
            'photo_url' => $this->photo_path ? Storage::disk('public')->url($this->photo_path) : null,
            'screenshot_url' => $this->screenshot_path ? Storage::disk('public')->url($this->screenshot_path) : null,
        ];
    }
}
