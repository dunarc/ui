<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The email after an admin turned off someone's two-factor sign-in, so they know and can turn it on again.
 */
class TwoFactorTurnedOff extends Notification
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
            ->subject("Two-factor sign-in is off on your {$name} account")
            ->line("Our support team turned off two-factor sign-in on your {$name} account, as you asked.")
            ->line('Signing in now needs only your password. Turn two-factor on again in Settings › Security.')
            ->line('If you did not ask for this, reply to this email straight away.');
    }
}
