<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" style="color-scheme: light">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @php
            $meta = $page['props']['meta'] ?? null;
            // Judul yang sudah memuat nama situs tidak diberi sufiks lagi.
            $fullTitle = ! $meta ? config('app.name') : (str_contains($meta['title'], config('app.name')) ? $meta['title'] : $meta['title'].' | '.config('app.name'));
        @endphp
        <x-inertia::head>
            <title>{{ $fullTitle }}</title>
            @if ($meta)
                <meta name="description" data-inertia="description" content="{{ $meta['description'] }}">
            @endif
        </x-inertia::head>
        {{-- Di luar x-inertia::head agar tetap tampil saat SSR mengganti isi head. --}}
        @if ($meta)
                @php
                    $article = $page['props']['article'] ?? null;
                    $contact = $page['props']['contact'] ?? [];
                    $title = $fullTitle;
                    $image = ($article['cover_url'] ?? null) ?: asset('og-image.png');
                    $schema = [[
                        '@context' => 'https://schema.org',
                        '@type' => 'ProfessionalService',
                        'name' => config('app.name'),
                        'url' => url('/'),
                        'logo' => asset('logo.svg'),
                        'image' => asset('og-image.png'),
                        'description' => 'Jasa pembuatan website untuk perusahaan importir, jasa impor, distributor pipa HDPE, LSM, dan yayasan. Domain, hosting, SSL, dan email bisnis termasuk selama berlangganan.',
                        'areaServed' => 'ID',
                        'email' => $contact['email'] ?? null,
                        'telephone' => ($contact['whatsapp'] ?? null) ? '+'.$contact['whatsapp'] : null,
                        'address' => ($contact['address'] ?? null) ? ['@type' => 'PostalAddress', 'streetAddress' => $contact['address'], 'addressCountry' => 'ID'] : null,
                    ]];
                    if ($article) {
                        $schema[] = [
                            '@context' => 'https://schema.org',
                            '@type' => 'Article',
                            'headline' => $article['title'],
                            'description' => $article['excerpt'],
                            'image' => $image,
                            'datePublished' => $article['published_at'],
                            'mainEntityOfPage' => url()->current(),
                            'author' => ['@type' => 'Organization', 'name' => config('app.name')],
                            'publisher' => ['@type' => 'Organization', 'name' => config('app.name'), 'logo' => asset('logo.svg')],
                        ];
                    }
                    if (! empty($page['props']['faqs'])) {
                        $schema[] = [
                            '@context' => 'https://schema.org',
                            '@type' => 'FAQPage',
                            'mainEntity' => collect($page['props']['faqs'])->map(fn ($f) => [
                                '@type' => 'Question',
                                'name' => $f['question'],
                                'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['answer']],
                            ])->values(),
                        ];
                    }
                @endphp
                <link rel="canonical" href="{{ url()->current() }}">
                <meta property="og:type" content="{{ $article ? 'article' : 'website' }}">
                <meta property="og:site_name" content="{{ config('app.name') }}">
                <meta property="og:locale" content="id_ID">
                <meta property="og:title" content="{{ $title }}">
                <meta property="og:description" content="{{ $meta['description'] }}">
                <meta property="og:url" content="{{ url()->current() }}">
                <meta property="og:image" content="{{ $image }}">
                <meta name="twitter:card" content="summary_large_image">
                <script type="application/ld+json">@json(array_map('array_filter', $schema))</script>
        @endif
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
