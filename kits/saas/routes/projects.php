<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Projects\PinController;
use App\Http\Controllers\Projects\BulkController;
use App\Http\Controllers\Projects\ExportController;
use App\Http\Controllers\Projects\ArchiveController;
use App\Http\Controllers\Projects\ProjectController;
use App\Http\Controllers\Projects\RestoreController;
use App\Http\Controllers\Projects\DuplicateController;
use App\Http\Controllers\Projects\MilestoneController;
use App\Http\Controllers\Projects\ProjectViewController;
use App\Http\Controllers\Projects\ProjectStatusController;

// The sample record. A project's address is its key, such as /projects/HAL-142.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::post('projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::get('projects/new', [ProjectController::class, 'next'])->name('projects.next');

    Route::post('projects/bulk', [BulkController::class, 'store'])->name('projects.bulk');
    Route::post('projects/bulk/restore', [BulkController::class, 'restore'])->name('projects.bulk.restore');

    Route::post('project-views', [ProjectViewController::class, 'store'])->name('project-views.store');
    Route::delete('project-views/{view}', [ProjectViewController::class, 'destroy'])->name('project-views.destroy');

    // A deleted project still opens, to offer Restore.
    Route::get('projects/{project}', [ProjectController::class, 'show'])->withTrashed()->name('projects.show');
    Route::post('projects/{project}/restore', [RestoreController::class, 'store'])->withTrashed()->name('projects.restore');

    Route::get('projects/{project}/activity', [ProjectController::class, 'activity'])->name('projects.activity');
    Route::get('projects/{project}/edit', [ProjectController::class, 'edit'])->name('projects.edit');
    Route::put('projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');

    Route::patch('projects/{project}/status', [ProjectStatusController::class, 'update'])->name('projects.status');
    Route::post('projects/{project}/archive', [ArchiveController::class, 'store'])->name('projects.archive');
    Route::delete('projects/{project}/archive', [ArchiveController::class, 'destroy'])->name('projects.unarchive');
    Route::post('projects/{project}/duplicate', [DuplicateController::class, 'store'])->name('projects.duplicate');
    Route::get('projects/{project}/export', [ExportController::class, 'show'])->name('projects.export');
    Route::post('projects/{project}/pin', [PinController::class, 'store'])->name('projects.pin');
    Route::delete('projects/{project}/pin', [PinController::class, 'destroy'])->name('projects.unpin');

    Route::scopeBindings()->group(function () {
        Route::post('projects/{project}/milestones', [MilestoneController::class, 'store'])->name('projects.milestones.store');
        Route::patch('projects/{project}/milestones/{milestone}', [MilestoneController::class, 'update'])->name('projects.milestones.update');
        Route::delete('projects/{project}/milestones/{milestone}', [MilestoneController::class, 'destroy'])->name('projects.milestones.destroy');
    });
});
