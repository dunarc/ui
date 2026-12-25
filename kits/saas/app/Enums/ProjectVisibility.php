<?php

namespace App\Enums;

/**
 * Who can open a project. Owners and admins of the team always can.
 */
enum ProjectVisibility: string
{
    case Team = 'team';
    case Members = 'members';

    public function label(): string
    {
        return match ($this) {
            self::Team    => 'Everyone in the team',
            self::Members => 'Only its members',
        };
    }
}
