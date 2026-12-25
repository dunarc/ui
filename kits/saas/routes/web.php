<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\DemoDataController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Settings\EmailController;
use App\Http\Controllers\MaintenanceSubscriberController;

// There is no public page yet, so the address of the app opens the overview, or sign-in first.
Route::redirect('/', '/overview');

Route::middleware(['auth', 'verified'])->group(function () {
    // @kit teams
    // Where signing in lands: the overview of the team they had open last.
    Route::get('overview', HomeController::class)->name('home');

    // @end
    Route::get('notifications/{notification}/open', [NotificationController::class, 'open'])
        ->name('notifications.open');
    Route::post('notifications/read', [NotificationController::class, 'readAll'])
        ->name('notifications.read');
});

// The link in the email that confirms a new address. It works while signed in, in any team.
Route::get('settings/email/verify/{hash}', [EmailController::class, 'verify'])
    ->middleware(['auth', 'verified', 'signed'])
    ->name('settings.email.verify');

// The maintenance page's "Email me when it's back". bootstrap/app.php keeps it open while the app is down.
Route::post('maintenance/notify', [MaintenanceSubscriberController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('maintenance.notify');

// @kit teams
require __DIR__.'/teams.php';
// @end

// @kit social
require __DIR__.'/social.php';
// @end

// @kit admin
require __DIR__.'/admin.php';
// @end

// The app's pages, for people who are signed in.
$pages = Route::middleware(['auth', 'verified']);
// @kit teams
// Each address starts with the team's, such as /halcyon-studio/projects. SetCurrentTeam opens that team.
$pages = Route::prefix('{team}')->middleware(['auth', 'verified', 'team']);
// @end

$pages->group(function () {
    Route::get('overview', OverviewController::class)->name('overview');
    // Everything that happened across the projects.
    Route::get('activity', ActivityController::class)->name('activity');

    // The overview's "Load demo data" card. Closed unless config/demo.php turns it on.
    Route::post('demo', [DemoDataController::class, 'store'])->name('demo.store');
    Route::delete('demo', [DemoDataController::class, 'destroy'])->name('demo.destroy');
    Route::post('demo/dismiss', [DemoDataController::class, 'dismiss'])->name('demo.dismiss');

    require __DIR__.'/projects.php';
    require __DIR__.'/settings.php';
    // @kit billing
    require __DIR__.'/billing.php';
    // @end
});

// An address the app does not have. Going through here, not Laravel's own 404, means the page knows who is signed in.
Route::fallback(fn () => abort(404));
