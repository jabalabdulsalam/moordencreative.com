<?php

namespace App\Services;

use App\Data\TestimonialData;
use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Storage;

class TestimonialService
{
    /** @return Collection<int, Testimonial> */
    public function published(): Collection
    {
        return Testimonial::published()->orderBy('sort_order')->latest('id')->get();
    }

    public function create(TestimonialData $data): Testimonial
    {
        return Testimonial::create([
            ...$data->attributes(),
            'photo_path' => $data->photo?->store('testimonials', 'public'),
            'screenshot_path' => $data->screenshot?->store('testimonials', 'public'),
        ]);
    }

    public function update(Testimonial $testimonial, TestimonialData $data): Testimonial
    {
        $attributes = $data->attributes();
        $old = [];

        foreach (['photo' => 'photo_path', 'screenshot' => 'screenshot_path'] as $field => $column) {
            if ($data->{$field}) {
                $old[] = $testimonial->{$column};
                $attributes[$column] = $data->{$field}->store('testimonials', 'public');
            }
        }

        $testimonial->update($attributes);
        Storage::disk('public')->delete(array_filter($old));

        return $testimonial;
    }

    public function delete(Testimonial $testimonial): void
    {
        $testimonial->delete();
        Storage::disk('public')->delete(array_filter([$testimonial->photo_path, $testimonial->screenshot_path]));
    }
}
