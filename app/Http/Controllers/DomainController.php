<?php

namespace App\Http\Controllers;

use App\Services\DomainService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DomainController extends Controller
{
    public function __invoke(Request $request, DomainService $domains): JsonResponse
    {
        $domain = $domains->normalize($request->string('domain')->toString());

        if ($domain === null) {
            return response()->json([
                'message' => 'Nama domain belum benar. Contoh: tokoloen.com. Ekstensi yang didukung: .'.implode(', .', DomainService::EXTENSIONS).'.',
            ], 422);
        }

        return response()->json(['domain' => $domain, 'status' => $domains->check($domain)]);
    }
}
