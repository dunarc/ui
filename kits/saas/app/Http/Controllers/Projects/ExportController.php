<?php

namespace App\Http\Controllers\Projects;

use App\Models\Project;
use App\Models\Milestone;
use Illuminate\Support\Str;
use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    /**
     * The project and its milestones as a CSV file, one milestone a row, for a spreadsheet.
     */
    public function show(Project $project): StreamedResponse
    {
        $project->load('milestones');

        return response()->streamDownload(function () use ($project): void {
            $out = fopen('php://output', 'w');

            if ($out === false) {
                return;
            }

            fputcsv($out, ['Key', 'Project', 'Status', 'Area', 'Start', 'Due', 'Milestone', 'Milestone due', 'Milestone done'], escape: '');

            $row = [$project->key, $project->name, $project->status->label(), $project->area, $project->starts_on?->toDateString(), $project->due_on?->toDateString()];

            foreach ($project->milestones as $milestone) {
                /** @var Milestone $milestone */
                fputcsv($out, [...$row, $milestone->title, $milestone->due_on?->toDateString(), $milestone->completed_at ? 'Yes' : 'No'], escape: '');
            }

            if ($project->milestones->isEmpty()) {
                fputcsv($out, [...$row, null, null, null], escape: '');
            }

            fclose($out);
        }, Str::slug($project->key.' '.$project->name).'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
