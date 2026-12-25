<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The email after an admin signed in as someone, saying who and why, so nobody looks at an account unnoticed.
 */
class SignedInAsYou extends Notification
{
    use Queueable;

    public function __construct(private string $admin, private string $reason) {}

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
            ->subject("{$this->admin} signed in to your {$name} account")
            ->line("{$this->admin} from our team signed in to your {$name} account to look into something.")
            ->line("Why: {$this->reason}")
            ->line('They could not see or change your password or two-factor sign-in, and could not pay or delete anything.')
            ->line('If this worries you, reply to this email.');
    }
}
