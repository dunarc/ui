<?php

namespace App\Notifications;

use App\Models\User;
use App\Models\Project;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * To someone who asked to join a project: they were added, or not.
 */
class AccessAnswered extends Notification
{
    use Queueable;

    public function __construct(public Project $project, public User $by, public bool $added) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)->subject($this->added ? "You can open {$this->project->name}" : "About {$this->project->name}");

        if (! $this->added) {
            return $mail->line("{$this->by->name} did not add you to {$this->project->name}. You can ask them about it, or ask again later.");
        }

        return $mail
            ->line("{$this->by->name} added you to {$this->project->name}.")
            ->action("Open {$this->project->name}", $this->url());
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title'  => $this->added ?
                "**{$this->by->name}** added you to **{$this->project->name}**" :
                "**{$this->by->name}** did not add you to **{$this->project->name}**",
            'avatar' => [
                'name' => $this->by->name,
                'src'  => $this->by->avatar_url,
            ],
            'href'   => route('notifications.open', $this->id),
            'url'    => $this->added ? $this->url() : url(config()->string('fortify.home')),
        ];
    }

    private function url(): string
    {
        return route('projects.show', $this->project->routeParameters());
    }
}
