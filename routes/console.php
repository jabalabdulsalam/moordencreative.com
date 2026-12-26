<?php

use App\Services\ReminderService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('reminders:send', function (ReminderService $reminders) {
    $this->info("Pengingat terkirim: {$reminders->sendDue()}");
})->purpose('Kirim email pengingat masa aktif domain dan hosting (30 dan 7 hari sebelum habis)');

Schedule::command('reminders:send')->dailyAt('08:00')->withoutOverlapping();
