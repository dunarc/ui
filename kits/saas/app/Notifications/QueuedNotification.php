<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;

/**
 * What every notification of the app starts from. Emails go out on the queue, so nobody waits for the mail server, and
 * only once the change they tell about is saved. The bell shows its notification at once. A worker has no team open, so
 * a link must name its team.
 */
abstract class QueuedNotification extends Notification implements ShouldQueueAfterCommit
{
    use Queueable;

    /** Something deleted before the email went out, such as a comment, needs no email. */
    public bool $deleteWhenMissingModels = true;

    /**
     * @return array<string, string>
     */
    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }
}
