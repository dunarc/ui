<?php

namespace App\Notifications;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Bus\Queueable;
use App\Enums\NotificationTopic;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * For owners and admins, when someone takes an invite. Settings › Notifications chooses where it goes.
 */
class MemberJoined extends Notification
{
    use Queueable;

    public function __construct(public Team $team, public User $member, public TeamRole $role) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return array_values(array_filter([
            $notifiable->wantsNotification(NotificationTopic::Join, 'app') ? 'database' : null,
            $notifiable->wantsNotification(NotificationTopic::Join, 'email') ? 'mail' : null,
        ]));
    }

    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("{$this->member->name} joined {$this->team->name}")
            ->line("{$this->member->name} ({$this->member->email}) joined {$this->team->name} as a{$this->article()} {$this->role->label()}.")
            ->action('See the members', $this->url())
            ->line('You can choose which emails you get in Settings, under Notifications.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        return [
            'title'  => "**{$this->member->name}** joined **{$this->team->name}**",
            'avatar' => [
                'name' => $this->member->name,
                'src'  => $this->member->avatar_url,
            ],
            'href'   => route('notifications.open', $this->id),
            'url'    => $this->url(),
        ];
    }

    private function url(): string
    {
        return route('settings.show', [
            'team'    => $this->team->slug,
            'section' => 'members',
        ]);
    }

    private function article(): string
    {
        return $this->role === TeamRole::Admin ? 'n' : '';
    }
}
