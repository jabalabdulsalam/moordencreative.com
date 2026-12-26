<?php

namespace App\Services;

use App\Mail\ExpiryReminderMail;
use App\Models\ReminderLog;
use App\Models\Website;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ReminderService
{
    /** Ambang pengingat dari yang terdekat; satu tanggal habis hanya mendapat satu email per ambang. */
    private const THRESHOLDS = [7, 30];

    public function __construct(private SettingService $settings) {}

    public function sendDue(): int
    {
        $today = today();
        $window = [$today->startOfDay(), $today->addDays(max(self::THRESHOLDS))->endOfDay()];
        $sent = 0;

        Website::with('client')
            ->where(fn (Builder $q) => $q->whereBetween('domain_expires_at', $window)->orWhereBetween('hosting_expires_at', $window))
            ->each(function (Website $website) use ($today, &$sent) {
                foreach (['domain' => $website->domain_expires_at, 'hosting' => $website->hosting_expires_at] as $kind => $expiresAt) {
                    $sent += (int) $this->remind($website, $kind, $expiresAt, $today);
                }
            });

        return $sent;
    }

    private function remind(Website $website, string $kind, ?CarbonInterface $expiresAt, CarbonInterface $today): bool
    {
        if ($expiresAt === null || $expiresAt->lt($today)) {
            return false;
        }

        $daysLeft = (int) $today->diffInDays($expiresAt);
        $threshold = collect(self::THRESHOLDS)->first(fn (int $t) => $daysLeft <= $t);
        if ($threshold === null) {
            return false;
        }

        // Unique index di reminder_logs mencegah email ganda walau perintah dijalankan berulang.
        $log = ReminderLog::firstOrCreate(
            ['website_id' => $website->id, 'kind' => $kind, 'expires_on' => $expiresAt->toDateString(), 'threshold' => $threshold],
            ['sent_at' => now()],
        );
        if (! $log->wasRecentlyCreated) {
            return false;
        }

        try {
            $admin = $this->settings->notificationEmail();
            $clientEmail = $website->client->email;
            $mail = new ExpiryReminderMail($website, $kind, $daysLeft);

            $clientEmail
                ? Mail::to($clientEmail)->cc($admin)->send($mail)
                : Mail::to($admin)->send($mail);
        } catch (Throwable $e) {
            $log->delete();
            report($e);

            return false;
        }

        return true;
    }
}
