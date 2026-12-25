<?php

namespace App\Notifications;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The invite email. Its link works for the days in config/teams.php.
 * It is encrypted on the queue, as the link in it lets someone in.
 */
class InvitedToTeam extends QueuedNotification implements ShouldBeEncrypted
{
    public function __construct(public Team $team, public User $inviter, public TeamRole $role, public string $token) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $days = (int) config('teams.invite_days');

        return (new MailMessage)
            ->subject("{$this->inviter->name} invited you to {$this->team->name}")
            ->line("{$this->inviter->name} invited you to join {$this->team->name} on ".config('app.name')." as a{$this->article()} {$this->role->label()}.")
            ->action("Join {$this->team->name}", route('invites.show', $this->token))
            ->line("The link works for {$days} days. If you were not expecting it, you can leave this email.");
    }

    private function article(): string
    {
        return $this->role === TeamRole::Admin ? 'n' : '';
    }
}
