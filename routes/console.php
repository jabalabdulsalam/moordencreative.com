<?php

use App\Services\ReminderService;
use App\Services\TemplateService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('reminders:send', function (ReminderService $reminders) {
    $this->info("Pengingat terkirim: {$reminders->sendDue()}");
})->purpose('Kirim email pengingat masa aktif domain dan hosting (30 dan 7 hari sebelum habis)');

Artisan::command('templates:optimize-previews', function (TemplateService $templates) {
    $this->info("Pratinjau diubah ke WebP: {$templates->optimizeExistingPreviews()}");
})->purpose('Ubah gambar pratinjau template lama ke WebP 800 px');

Schedule::command('reminders:send')->dailyAt('08:00')->withoutOverlapping();
