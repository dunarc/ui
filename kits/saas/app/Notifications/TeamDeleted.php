<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;

/**
 * To everyone who was in a team when its owner deleted it.
 */
class TeamDeleted extends QueuedNotification
{
    public function __construct(public string $team, public string $by) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("{$this->team} was deleted")
            ->line("{$this->by} deleted {$this->team}, with its projects and their files.")
            ->line('Your account and your other teams are as they were.')
            ->action('Open '.config('app.name'), url(config()->string('fortify.home')));
    }
}
