<?php

namespace App\Notifications;

use App\Models\User;
use App\Models\AccessRequest;
use Illuminate\Bus\Queueable;
use App\Enums\NotificationTopic;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * To a project's owner, when someone asks to be added. It waits in the bell with Add and Decline, and goes by email as
 * the "Someone joins the team" choice in Settings › Notifications says.
 */
class AccessRequested extends Notification
{
    use Queueable;

    public function __construct(public AccessRequest $request) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return $notifiable->wantsNotification(NotificationTopic::Join, 'email') ?
            ['database', 'mail'] :
            ['database'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $project = $this->request->project;
        $person = $this->request->user;
        $mail = (new MailMessage)
            ->subject("{$person->name} asked to join {$project->name}")
            ->line("{$person->name} ({$person->email}) asked to be added to {$project->name}.");

        if ($this->request->note) {
            $mail->line('"'.$this->request->note.'"');
        }

        return $mail
            ->action('Answer on the Members tab', route('projects.members', $project->routeParameters()))
            ->line('You can choose which emails you get in Settings, under Notifications.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        $project = $this->request->project;
        $person = $this->request->user;
        $parameters = [...$project->routeParameters(), 'access' => $this->request->getKey()];

        return [
            'title'   => "**{$person->name}** asked to join **{$project->name}**",
            'quote'   => $this->request->note,
            'avatar'  => [
                'name' => $person->name,
                'src'  => $person->avatar_url,
            ],
            'href'    => route('notifications.open', $this->id),
            'url'     => route('projects.members', $project->routeParameters()),
            // The bell's buttons. Answering from the Members tab takes them away here too.
            'request' => $this->request->getKey(),
            'actions' => [
                [
                    'label'   => 'Add to project',
                    'name'    => 'add',
                    'primary' => true,
                    'url'     => route('projects.requests.update', $parameters),
                    'method'  => 'post',
                ],
                [
                    'label'  => 'Decline',
                    'name'   => 'decline',
                    'url'    => route('projects.requests.destroy', $parameters),
                    'method' => 'delete',
                ],
            ],
        ];
    }
}
