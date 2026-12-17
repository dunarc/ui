<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The one email after someone deletes their account in Settings › Security.
 */
class AccountDeleted extends Notification
{
    use Queueable;

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $name = config('app.name');

        return (new MailMessage)
            ->subject("Your {$name} account is deleted")
            ->line("Your {$name} account, profile and settings are gone, and every device is signed out.")
            ->line('This is the last email we send to this address. You are welcome back any time.');
    }
}
