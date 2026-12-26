<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Fortify;

class TwoFactorSetupController extends Controller
{
    public function __invoke(TwoFactorAuthenticationRequest $request): Response|RedirectResponse
    {
        $request->ensureStateIsValid();

        $enabled = $request->user()->hasEnabledTwoFactorAuthentication();

        // Halaman ini hanya untuk setup; setelah konfirmasi, langkah kode cadangan tampil sekali.
        if ($enabled && session('status') !== Fortify::TWO_FACTOR_AUTHENTICATION_CONFIRMED) {
            return to_route('dashboard');
        }

        return Inertia::render('auth/two-factor-setup', [
            'twoFactorEnabled' => $enabled,
        ]);
    }
}
