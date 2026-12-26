<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Template;
use App\Services\ArticleService;
use App\Services\CatalogService;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __invoke(CatalogService $catalog, ArticleService $articles): Response
    {
        $urls = [
            route('home'), route('catalog.index'), route('packages'), route('faq'), route('contact'), route('order.create'), route('legal'), route('portfolio'),
            route('journal.index'),
            ...array_map(fn (int|string $slug) => route('services.show', $slug), array_keys(config('layanan'))),
            ...$catalog->templates()->map(fn (Template $t) => route('catalog.show', $t->slug)),
            ...$articles->paginate(500)->map(fn (Article $a) => route('journal.show', $a->slug)),
        ];

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $url) {
            $xml .= '  <url><loc>'.e($url).'</loc></url>'."\n";
        }

        return response($xml.'</urlset>'."\n", 200, ['Content-Type' => 'application/xml']);
    }
}
