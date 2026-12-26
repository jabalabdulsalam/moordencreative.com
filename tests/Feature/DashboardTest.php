<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('users without two factor are sent to two factor setup', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('dashboard'))->assertRedirect(route('two-factor.setup'));
});

test('users with two factor can visit the dashboard', function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());

    $this->get(route('dashboard'))->assertOk();
});
