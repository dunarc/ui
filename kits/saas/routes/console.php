<?php

use App\Models\Project;
use App\Models\AdminAudit;
use App\Models\WebhookEvent;
use App\Models\ProjectImport;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Deleted projects are kept for the days in config/projects.php, then removed for good. Imports left
// half done go after a day.
$pruned = [Project::class, ProjectImport::class];
// @kit admin
// The audit log keeps two years.
$pruned[] = AdminAudit::class;
// @end
// @kit webhooks
// Handled webhook events go after the days in config/webhooks.php.
$pruned[] = WebhookEvent::class;
// @end
Schedule::command('model:prune', ['--model' => $pruned])->daily();
// @kit admin
// @kit billing

// Plans that ended without news from the payment provider, for the revenue in the owner admin.
Schedule::command('app:billing:record')->daily();
// @end
// @end
