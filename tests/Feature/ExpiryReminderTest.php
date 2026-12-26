<?php

use App\Mail\ExpiryReminderMail;
use App\Models\Client;
use App\Models\Website;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    Mail::fake();
    config(['app.order_notification_email' => 'admin@moordencreative.com']);
    $this->travelTo(now()->setDate(2027, 1, 1)->startOfDay());
});

function websiteExpiringIn(int $days, ?string $clientEmail = 'klien@example.com'): Website
{
    return Website::create([
        'client_id' => Client::create(['name' => 'Klien', 'email' => $clientEmail])->id,
        'domain' => fake()->unique()->domainName(),
        'domain_expires_at' => now()->addDays($days)->toDateString(),
    ]);
}

test('reminders go out 30 and 7 days before expiry to the client and admin', function () {
    websiteExpiringIn(30);
    websiteExpiringIn(7);
    websiteExpiringIn(45);

    $this->artisan('reminders:send')->assertSuccessful();

    Mail::assertSent(ExpiryReminderMail::class, 2);
    Mail::assertSent(ExpiryReminderMail::class, fn ($mail) => $mail->hasTo('klien@example.com')
        && $mail->hasCc('admin@moordencreative.com')
        && $mail->daysLeft === 30
        && $mail->kind === 'domain');
});

test('each reminder is sent only once per expiry date', function () {
    $website = websiteExpiringIn(30);

    $this->artisan('reminders:send');
    $this->artisan('reminders:send');
    $this->travel(1)->day();
    $this->artisan('reminders:send');

    Mail::assertSent(ExpiryReminderMail::class, 1);

    $this->travelTo(now()->setDate(2027, 1, 24));
    $this->artisan('reminders:send');
    Mail::assertSent(ExpiryReminderMail::class, 2);

    $website->update(['domain_expires_at' => now()->addYear()->addDays(30)->toDateString()]);
    $this->travelTo(now()->addYear());
    $this->artisan('reminders:send');
    Mail::assertSent(ExpiryReminderMail::class, 3);
});

test('a missed run still sends the reminder late, but never the 30 day one inside 7 days', function () {
    websiteExpiringIn(28);
    websiteExpiringIn(5);

    $this->artisan('reminders:send');

    Mail::assertSent(ExpiryReminderMail::class, 2);
    Mail::assertSent(ExpiryReminderMail::class, fn ($mail) => $mail->daysLeft === 28);
    Mail::assertSent(ExpiryReminderMail::class, fn ($mail) => $mail->daysLeft === 5);
});

test('clients without email still trigger an admin reminder', function () {
    websiteExpiringIn(7, null);

    $this->artisan('reminders:send');

    Mail::assertSent(ExpiryReminderMail::class, fn ($mail) => $mail->hasTo('admin@moordencreative.com'));
});

test('hosting expiry is reminded separately from the domain', function () {
    $website = websiteExpiringIn(30);
    $website->update(['hosting_expires_at' => now()->addDays(7)->toDateString()]);

    $this->artisan('reminders:send');

    Mail::assertSent(ExpiryReminderMail::class, fn ($mail) => $mail->kind === 'hosting' && $mail->daysLeft === 7);
    Mail::assertSent(ExpiryReminderMail::class, 2);
});

test('the reminder command is scheduled daily', function () {
    $events = collect(app(Schedule::class)->events());

    expect($events->contains(fn ($e) => str_contains($e->command, 'reminders:send') && $e->expression === '0 8 * * *'))->toBeTrue();
});
