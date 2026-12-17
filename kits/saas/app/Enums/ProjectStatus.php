<?php

namespace App\Enums;

use App\Enums\Concerns\DisplaysStatus;

/**
 * Where a project stands. "Overdue" is not one of them: a project is overdue when its due date passes before it is done.
 */
enum ProjectStatus: string
{
    use DisplaysStatus;

    case Planned = 'planned';
    case OnTrack = 'on_track';
    case AtRisk = 'at_risk';
    case Done = 'done';

    public function label(): string
    {
        return match ($this) {
            self::Planned => 'Planned',
            self::OnTrack => 'On track',
            self::AtRisk  => 'At risk',
            self::Done    => 'Done',
        };
    }

    public function colour(): StatusColour
    {
        return match ($this) {
            self::Planned => StatusColour::Info,
            self::OnTrack => StatusColour::Success,
            self::AtRisk  => StatusColour::Warning,
            self::Done    => StatusColour::Neutral,
        };
    }
}
