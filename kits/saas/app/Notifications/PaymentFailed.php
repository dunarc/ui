<?php

namespace App\Notifications;

use App\Models\User;
use App\Billing\Money;
use Illuminate\Bus\Queueable;
use App\Billing\BillingInvoice;
use App\Enums\NotificationTopic;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * For owners and admins, or the person who pays, when a payment does not go through. Settings › Notifications
 * chooses where it goes.
 */
class PaymentFailed extends Notification
{
    use Queueable;

    public function __construct(public string $payer, public string $plan, public BillingInvoice $invoice, public string $url) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return array_values(array_filter([
            $notifiable->wantsNotification(NotificationTopic::Billing, 'app') ? 'database' : null,
            $notifiable->wantsNotification(NotificationTopic::Billing, 'email') ? 'mail' : null,
        ]));
    }

    public function toMail(User $notifiable): MailMessage
    {
        $amount = Money::format($this->invoice->amount, $this->invoice->currency);

        return (new MailMessage)
            ->subject("The payment for {$this->plan} did not go through")
            ->line("We could not take {$amount} for {$this->payer}'s {$this->plan} plan.")
            ->line($this->nextTry())
            ->action('Update the card', $this->url)
            ->line('You can choose which emails you get in Settings, under Notifications.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        return [
            'title' => "The payment for **{$this->plan}** did not go through",
            'body'  => $this->nextTry(),
            'href'  => route('notifications.open', $this->id),
            'url'   => $this->url,
        ];
    }

    private function nextTry(): string
    {
        $next = $this->invoice->next_attempt_at;

        return $next !== null ?
            "We try again on {$next->format('M j')}. Update the card to keep {$this->plan}." :
            "That was the last try, so {$this->payer} moves to the free plan. Nothing is deleted.";
    }
}
