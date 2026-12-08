<?php

namespace App\Enums\Concerns;

use App\Enums\StatusColour;

/**
 * Add to a backed enum to show its cases with XStatusBadge.
 */
trait DisplaysStatus
{
    abstract public function label(): string;

    abstract public function colour(): StatusColour;

    /**
     * @return array{value: int|string, label: string, colour: string}
     */
    public function toDisplay(): array
    {
        return [
            'value'  => $this->value,
            'label'  => $this->label(),
            'colour' => $this->colour()->value,
        ];
    }

    /**
     * @return list<array{value: int|string, label: string, colour: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $status): array => $status->toDisplay(), self::cases());
    }
}
