<?php

use App\Models\Project;
use App\Models\ProjectImport;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Deleted projects are kept for the days in config/projects.php, then removed for good. Imports left
// half done go after a day.
Schedule::command('model:prune', ['--model' => [Project::class, ProjectImport::class]])->daily();
