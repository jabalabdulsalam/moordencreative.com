<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class ContentSecurityPolicy
{
    public function handle(Request $request, Closure $next): Response
    {
        // Server dev Vite memuat skrip dan websocket dari port lain; CSP hanya untuk aset hasil build.
        if (Vite::isRunningHot()) {
            return $next($request);
        }

        $nonce = Vite::useCspNonce();
        $response = $next($request);

        $appOrigin = rtrim((string) config('app.url'), '/');
        $demoOrigin = $request->getScheme().'://'.config('app.demo_domain');

        $response->headers->set('Content-Security-Policy', implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'nonce-{$nonce}'",
            // Atribut style dari React (grafik, animasi) butuh unsafe-inline.
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' {$appOrigin} data: blob:",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-src {$demoOrigin}",
            "frame-ancestors 'self'",
            "form-action 'self'",
            "base-uri 'self'",
            "object-src 'none'",
        ]));

        return $response;
    }
}
