<?php

use App\Listeners\ConfirmPasswordForTwoFactorSetup;
use App\Models\User;
use Illuminate\Auth\Events\Login;
use Illuminate\Contracts\Auth\StatefulGuard;
use Illuminate\Support\Facades\Auth;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Fortify;

test('first login goes straight to the setup page without asking the password again', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

    $this->get(route('dashboard'))->assertRedirect(route('two-factor.setup'));

    $this->get(route('two-factor.setup'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/two-factor-setup')
            ->where('twoFactorEnabled', false));

    $this->post(route('two-factor.enable'))->assertSessionDoesntHaveErrors()->assertRedirect();
    expect($user->fresh()->two_factor_secret)->not->toBeNull();
});

test('the login password confirmation only lasts for the setup window', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

    $this->travel(ConfirmPasswordForTwoFactorSetup::WINDOW_SECONDS + 1)->seconds();

    $this->post(route('two-factor.enable'))->assertRedirect(route('password.confirm'));
});

test('login does not pre-confirm the password for users who already use two factor', function () {
    Auth::login(User::factory()->withTwoFactor()->create());

    expect(session()->has('auth.password_confirmed_at'))->toBeFalse();
});

test('remember-me logins do not pre-confirm the password', function () {
    $guard = Mockery::mock(StatefulGuard::class);
    $guard->shouldReceive('viaRemember')->andReturnTrue();
    Auth::shouldReceive('guard')->with('web')->andReturn($guard);

    (new ConfirmPasswordForTwoFactorSetup)->handle(new Login('web', User::factory()->create(), true));

    expect(session()->has('auth.password_confirmed_at'))->toBeFalse();
});

test('users who finished setup are sent to the dashboard', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create())
        ->get(route('two-factor.setup'))
        ->assertRedirect(route('dashboard'));
});

test('the recovery codes step is shown right after confirming', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create())
        ->withSession(['status' => Fortify::TWO_FACTOR_AUTHENTICATION_CONFIRMED])
        ->get(route('two-factor.setup'))
        ->assertInertia(fn (Assert $page) => $page->where('twoFactorEnabled', true));
});

test('guests cannot open the setup page', function () {
    $this->get(route('two-factor.setup'))->assertRedirect(route('login'));
});
