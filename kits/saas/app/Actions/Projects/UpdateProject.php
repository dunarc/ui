<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use Illuminate\Support\Arr;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;

/**
 * Saves the edit page. A new status is written as its own line of the history, as it is from the board.
 */
class UpdateProject
{
    /** How each field is named in the history: "changed the name and the due date". */
    private const NAMES = [
        'name'        => 'the name',
        'description' => 'the description',
        'area'        => 'the area',
        'starts_on'   => 'the start date',
        'due_on'      => 'the due date',
    ];

    public function __construct(private ChangeProjectStatus $changeStatus) {}

    /**
     * @param  array{name: string, description?: string|null, status: string, area?: string|null, starts_on?: string|null, due_on?: string|null}  $fields
     */
    public function handle(Project $project, User $user, array $fields): void
    {
        $project->fill(Arr::only($fields, array_keys(self::NAMES)));

        $changed = array_values(array_intersect_key(self::NAMES, $project->getDirty()));

        $project->save();

        if ($changed) {
            $project->record(ActivityEvent::Updated, $user, ['changes' => Arr::join($changed, ', ', ' and ')]);
        }

        $this->changeStatus->handle($project, $user, ProjectStatus::from($fields['status']));
    }
}
