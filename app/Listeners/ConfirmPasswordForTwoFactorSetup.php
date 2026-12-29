<?php

namespace App\Listeners;

use App\Models\User;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Facades\Auth;

class ConfirmPasswordForTwoFactorSetup
{
    public const WINDOW_SECONDS = 15 * 60;

    public function handle(Login $event): void
    {
        if (! $event->user instanceof User || $event->user->two_factor_confirmed_at || Auth::guard($event->guard)->viaRemember()) {
            return;
        }

        // RequirePassword hanya membaca waktu konfirmasi, jadi waktu dimundurkan agar kedaluwarsa 15 menit lagi, bukan 3 jam.
        session()->put(
            'auth.password_confirmed_at',
            time() - config('auth.password_timeout') + self::WINDOW_SECONDS,
        );
    }
}
