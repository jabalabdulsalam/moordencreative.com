<?php

use App\Models\Template;
use Illuminate\Support\Facades\Storage;

test('pages send a strict content security policy with a script nonce', function () {
    $csp = $this->get(route('home'))->assertOk()->headers->get('Content-Security-Policy');

    expect($csp)->toMatch("/script-src 'self' 'nonce-[A-Za-z0-9]{40}'/")
        ->toContain('frame-src http://'.config('app.demo_domain'))
        ->toContain("object-src 'none'")
        ->not->toContain("script-src 'self' 'unsafe-inline'");
});

test('each response gets a fresh nonce', function () {
    $first = $this->get(route('home'))->headers->get('Content-Security-Policy');
    $second = $this->get(route('home'))->headers->get('Content-Security-Policy');

    expect($first)->not->toBe($second);
});

test('demo pages keep their own sandbox policy', function () {
    Storage::fake('local');
    Storage::disk('local')->put('demos/abc/index.html', '<h1>Demo</h1>');
    $template = Template::factory()->create(['slug' => 'toko', 'demo_path' => 'demos/abc']);

    $csp = $this->get('http://'.config('app.demo_domain').'/'.$template->slug.'/index.html')
        ->assertOk()
        ->headers->get('Content-Security-Policy');

    expect($csp)->toStartWith('sandbox')->not->toContain('nonce-');
});
