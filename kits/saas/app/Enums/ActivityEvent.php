<?php

namespace App\Enums;

/**
 * What happened to a project, as the activity log records it.
 */
enum ActivityEvent: string
{
    case Created = 'created';
    case Imported = 'imported';
    case StatusChanged = 'status_changed';
    case MilestoneCompleted = 'milestone_completed';
    case Completed = 'completed';
    case Updated = 'updated';
    case MilestoneAdded = 'milestone_added';
    case Archived = 'archived';
    case Unarchived = 'unarchived';
    case Restored = 'restored';
    case Commented = 'commented';
    case FilesAdded = 'files_added';
    // @kit teams
    case Moved = 'moved';
    // @end
}
