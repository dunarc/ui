<?php

namespace App\Notifications;

use App\Models\Project;
use App\Enums\NotificationTopic;

/**
 * "Zainab Musa commented on Brand refresh", for the project's owner.
 */
class CommentedOnProject extends CommentNotification
{
    protected function topic(): NotificationTopic
    {
        return NotificationTopic::Comment;
    }

    protected function title(Project $project): string
    {
        return "**{$this->author->name}** commented on **{$project->name}**";
    }
}
