<?php

namespace App\Notifications;

use App\Models\User;
use App\Models\Comment;
use App\Models\Project;
use Illuminate\Support\Str;
use Illuminate\Bus\Queueable;
use App\Enums\NotificationTopic;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * A comment someone should know about, in the bell and by email, as their Settings › Notifications choose.
 */
abstract class CommentNotification extends Notification
{
    use Queueable;

    public function __construct(public Comment $comment, public User $author) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return array_values(array_filter([
            $notifiable->wantsNotification($this->topic(), 'app') ? 'database' : null,
            $notifiable->wantsNotification($this->topic(), 'email') ? 'mail' : null,
        ]));
    }

    public function toMail(User $notifiable): MailMessage
    {
        $project = $this->comment->project;

        return (new MailMessage)
            ->subject(str_replace('**', '', $this->title($project)))
            ->line(str_replace('**', '', $this->title($project)).':')
            ->line('"'.Str::limit($this->comment->plainText(), 500).'"')
            ->action('Open the project', $this->url($project))
            ->line('You can choose which emails you get in Settings, under Notifications.');
    }

    /**
     * For the bell, which XNotifications shows.
     *
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        $project = $this->comment->project;

        return [
            'title'    => $this->title($project),
            'quote'    => Str::limit($this->comment->plainText(), 200),
            'avatar'   => [
                'name' => $this->author->name,
                'src'  => $this->author->avatar_url,
            ],
            'href'     => route('notifications.open', $this->id),
            'url'      => $this->url($project),
            'category' => $this->topic() === NotificationTopic::Mention ? 'mentions' : null,
        ];
    }

    /**
     * The Settings › Notifications topic it belongs to.
     */
    abstract protected function topic(): NotificationTopic;

    /**
     * The line in the bell, with names in **bold**.
     */
    abstract protected function title(Project $project): string;

    private function url(Project $project): string
    {
        return route('projects.activity', $project->routeParameters());
    }
}
