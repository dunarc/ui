<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\URL;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * Sent to a new address from Settings › Profile. The address only takes over once this link is opened.
 */
class VerifyNewEmail extends Notification
{
    use Queueable;

    public function __construct(public User $user) {}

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
        $minutes = (int) config('auth.verification.expire', 60);

        return (new MailMessage)
            ->subject("Confirm your new email for {$name}")
            ->line("You asked to sign in to {$name} with this address from now on.")
            ->action('Use this address', $this->url())
            ->line("The link works for {$minutes} minutes, while you are signed in. Until you open it, you keep signing in with {$this->user->email}.")
            ->line('If you did not ask for this, you can ignore this email.');
    }

    /**
     * A signed link that names the address, so a newer change makes an older link stop working.
     */
    public function url(): string
    {
        return URL::temporarySignedRoute('settings.email.verify', now()->addMinutes((int) config('auth.verification.expire', 60)), [
            'hash' => sha1((string) $this->user->pending_email),
        ]);
    }
}
