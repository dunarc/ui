<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The one email for people who asked on the maintenance page.
 */
class BackFromMaintenance extends Notification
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
            ->subject("{$name} is back")
            ->line("The maintenance is done and {$name} is working again. Everything is where you left it.")
            ->action("Open {$name}", url('/'))
            ->line('We only sent this because you asked on the maintenance page.');
    }
}
