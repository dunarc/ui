<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Project;
use App\Models\ProjectImport;
use App\Support\Import\ImportRows;
use Illuminate\Support\Facades\DB;

/**
 * Makes a project of each ready row of an import, in the file's order, and takes them away again on Undo.
 */
class ImportProjects
{
    public function __construct(private CreateProject $create) {}

    /**
     * @return int How many projects it made.
     */
    public function run(ProjectImport $import, User $user): int
    {
        $rows = (new ImportRows($import))->ready();

        DB::transaction(function () use ($import, $user, $rows): void {
            foreach ($rows as $row) {
                $this->create->handle($user, $row['values'], $import);
            }

            $import->update(['imported_at' => now()]);
        });

        return count($rows);
    }

    /**
     * Deletes the projects it made. Like any deleted project, each can be restored for the days in
     * config/projects.php.
     */
    public function undo(ProjectImport $import): int
    {
        return DB::transaction(function () use ($import): int {
            $projects = $import->projects()->withoutTrashed()->get();
            $projects->each(fn (Project $project) => $project->delete());
            $import->update(['undone_at' => now()]);

            return $projects->count();
        });
    }
}
