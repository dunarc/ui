<?php

namespace App\Notifications;

use App\Models\Team;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * To the new owner of a team. It always goes out, like the emails about security.
 */
class OwnershipTransferred extends Notification
{
    use Queueable;

    public function __construct(public Team $team, public User $from) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("You now own {$this->team->name}")
            ->line("{$this->from->name} made you the owner of {$this->team->name}. They stay in the team as an admin.")
            ->line('As the owner, you look after billing, and you are the only one who can delete the team or give it to someone else.')
            ->action("Open {$this->team->name}", $this->url());
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title'  => "**{$this->from->name}** made you the owner of **{$this->team->name}**",
            'avatar' => [
                'name' => $this->from->name,
                'src'  => $this->from->avatar_url,
            ],
            'href'   => route('notifications.open', $this->id),
            'url'    => $this->url(),
        ];
    }

    private function url(): string
    {
        return route('settings.show', [
            'team'    => $this->team->slug,
            'section' => 'general',
        ]);
    }
}
