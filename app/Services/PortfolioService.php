<?php

namespace App\Services;

use App\Data\PortfolioData;
use App\Models\Portfolio;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Storage;

class PortfolioService
{
    /** @return Collection<int, Portfolio> */
    public function published(): Collection
    {
        return Portfolio::published()->orderBy('sort_order')->latest('id')->get();
    }

    public function create(PortfolioData $data): Portfolio
    {
        return Portfolio::create([
            ...$data->attributes(),
            'screenshot_path' => $data->screenshot?->store('portfolios', 'public'),
        ]);
    }

    public function update(Portfolio $portfolio, PortfolioData $data): Portfolio
    {
        $attributes = $data->attributes();
        $old = null;

        if ($data->screenshot) {
            $old = $portfolio->screenshot_path;
            $attributes['screenshot_path'] = $data->screenshot->store('portfolios', 'public');
        }

        $portfolio->update($attributes);
        if ($old) {
            Storage::disk('public')->delete($old);
        }

        return $portfolio;
    }

    public function delete(Portfolio $portfolio): void
    {
        $portfolio->delete();
        if ($portfolio->screenshot_path) {
            Storage::disk('public')->delete($portfolio->screenshot_path);
        }
    }
}
