<?php

namespace App\Notifications;

use App\Billing\BillingInvoice;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The email after an admin gave a payment back, with the amount and the credit note.
 */
class PaymentRefunded extends QueuedNotification
{
    /**
     * @param  string  $amount  Written out, such as "$108.00".
     */
    public function __construct(
        public string $payer,
        public string $amount,
        public BillingInvoice $invoice,
        public ?string $creditNote,
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject("{$this->amount} is on its way back to you")
            ->line("We gave back {$this->amount} of {$this->payer}'s payment for {$this->invoice->description}, invoice {$this->invoice->number}.")
            ->line('It goes to the card you paid with, and takes 5 to 10 days to show there. Your plan stays as it is.');

        return $this->creditNote !== null ? $mail->action('Get the credit note', $this->creditNote) : $mail;
    }
}
