<?php

namespace App\Enums;

/**
 * What someone can do in a team. A team has one owner.
 */
enum TeamRole: string
{
    case Owner = 'owner';
    case Admin = 'admin';
    case Member = 'member';

    public function label(): string
    {
        return match ($this) {
            self::Owner  => 'Owner',
            self::Admin  => 'Admin',
            self::Member => 'Member',
        };
    }

    /**
     * One line under the role in the role menu.
     */
    public function note(): string
    {
        return match ($this) {
            // @kit billing
            self::Owner  => 'Everything, including billing and deleting the team',
            // @else
            // + self::Owner  => 'Everything, including deleting the team',
            // @end
            self::Admin  => 'Everything except deleting the team',
            self::Member => 'Makes projects and works on the ones they are on',
        };
    }

    /**
     * Owners and admins run the team: members, invites, the team's name and every project.
     */
    public function runsTeam(): bool
    {
        return $this !== self::Member;
    }

    /**
     * The roles an invite or a role change can give. Ownership only moves by transfer.
     *
     * @return list<self>
     */
    public static function assignable(): array
    {
        return [self::Admin, self::Member];
    }

    /**
     * For the role menu.
     *
     * @return list<array{value: string, label: string, description: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $role): array => [
            'value'       => $role->value,
            'label'       => $role->label(),
            'description' => $role->note(),
        ], self::assignable());
    }
}
