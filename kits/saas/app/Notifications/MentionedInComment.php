<?php

namespace App\Notifications;

use App\Models\Project;
use App\Enums\NotificationTopic;

/**
 * "Zainab Musa mentioned you in Brand refresh".
 */
class MentionedInComment extends CommentNotification
{
    protected function topic(): NotificationTopic
    {
        return NotificationTopic::Mention;
    }

    protected function title(Project $project): string
    {
        return "**{$this->author->name}** mentioned you in **{$project->name}**";
    }
}
