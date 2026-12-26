<?php

namespace App\Mail;

use App\Models\Website;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ExpiryReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Website $website, public string $kind, public int $daysLeft) {}

    public function envelope(): Envelope
    {
        $label = $this->kind === 'domain' ? 'Domain' : 'Hosting';

        return new Envelope(subject: "{$label} {$this->website->domain} habis dalam {$this->daysLeft} hari");
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.expiry-reminder', with: [
            'label' => $this->kind === 'domain' ? 'domain' : 'hosting',
            'expiresAt' => $this->kind === 'domain' ? $this->website->domain_expires_at : $this->website->hosting_expires_at,
        ]);
    }
}
