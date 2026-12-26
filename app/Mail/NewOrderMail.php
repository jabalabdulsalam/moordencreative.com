<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewOrderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Pesanan baru {$this->order->number}: {$this->order->business_name}",
            replyTo: [$this->order->email],
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.new-order', with: [
            'order' => $this->order->loadMissing('category', 'template', 'package'),
        ]);
    }
}
