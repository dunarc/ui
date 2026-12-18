<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\DemoDataController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\MaintenanceSubscriberController;

// There is no public page yet, so the address of the app opens the overview, or sign-in first.
Route::redirect('/', '/overview');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('overview', OverviewController::class)->name('overview');
    // Everything that happened across the projects.
    Route::get('activity', ActivityController::class)->name('activity');

    // The overview's "Load demo data" card. Closed unless config/demo.php turns it on.
    Route::post('demo', [DemoDataController::class, 'store'])->name('demo.store');
    Route::delete('demo', [DemoDataController::class, 'destroy'])->name('demo.destroy');
    Route::post('demo/dismiss', [DemoDataController::class, 'dismiss'])->name('demo.dismiss');

    Route::get('notifications/{notification}/open', [NotificationController::class, 'open'])->name('notifications.open');
    Route::post('notifications/read', [NotificationController::class, 'readAll'])->name('notifications.read');
});

// The maintenance page's "Email me when it's back". bootstrap/app.php keeps it open while the app is down.
Route::post('maintenance/notify', [MaintenanceSubscriberController::class, 'store'])->middleware('throttle:5,1')->name('maintenance.notify');

require __DIR__.'/projects.php';
require __DIR__.'/settings.php';

// @kit social
require __DIR__.'/social.php';
// @end

// An address the app does not have. Going through here, not Laravel's own 404, means the page knows who is signed in.
Route::fallback(fn () => abort(404));
