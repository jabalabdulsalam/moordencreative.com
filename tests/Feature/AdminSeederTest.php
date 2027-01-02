<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Hash;

test('seeder creates the admin from env config', function () {
    config(['app.admin_email' => 'admin@moordencreative.com', 'app.admin_password' => 'rahasia-panjang-123']);

    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    $admin = User::sole();
    expect($admin->email)->toBe('admin@moordencreative.com')
        ->and(Hash::check('rahasia-panjang-123', $admin->password))->toBeTrue()
        ->and($admin->is_admin)->toBeTrue()
        ->and($admin->email_verified_at)->not->toBeNull();
});

test('seeder refuses to run without admin password', function () {
    config(['app.admin_email' => 'admin@moordencreative.com', 'app.admin_password' => null]);

    $this->seed(DatabaseSeeder::class);
})->throws(RuntimeException::class);
