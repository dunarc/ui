<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Projects\PinController;
use App\Http\Controllers\Projects\BulkController;
use App\Http\Controllers\Projects\FileController;
use App\Http\Controllers\Projects\ExportController;
use App\Http\Controllers\Projects\ImportController;
use App\Http\Controllers\Projects\ArchiveController;
use App\Http\Controllers\Projects\CommentController;
use App\Http\Controllers\Projects\ProjectController;
use App\Http\Controllers\Projects\RestoreController;
use App\Http\Controllers\Projects\DuplicateController;
use App\Http\Controllers\Projects\MilestoneController;
use App\Http\Controllers\Projects\MoveProjectController;
use App\Http\Controllers\Projects\ProjectViewController;
use App\Http\Controllers\Projects\AccessRequestController;
use App\Http\Controllers\Projects\ProjectMemberController;
use App\Http\Controllers\Projects\ProjectStatusController;

// The sample record. A project's address is its key, such as /projects/HAL-142.
// routes/web.php loads this file inside the group for signed-in people.
Route::get('projects', [ProjectController::class, 'index'])->name('projects.index');
Route::post('projects', [ProjectController::class, 'store'])->name('projects.store');
Route::get('projects/new', [ProjectController::class, 'next'])->name('projects.next');

// Import from a CSV file, before {project} so "import" is not read as a key.
Route::get('projects/import', [ImportController::class, 'create'])->name('projects.import');
Route::post('projects/import', [ImportController::class, 'store'])->name('projects.import.store');
Route::get('projects/import/template', [ImportController::class, 'template'])
    ->name('projects.import.template');
Route::get('projects/import/{import}', [ImportController::class, 'show'])
    ->name('projects.import.show');
Route::put('projects/import/{import}', [ImportController::class, 'update'])
    ->name('projects.import.update');
Route::delete('projects/import/{import}', [ImportController::class, 'destroy'])
    ->name('projects.import.destroy');
Route::patch('projects/import/{import}/rows', [ImportController::class, 'rows'])
    ->name('projects.import.rows');
Route::get('projects/import/{import}/left-out', [ImportController::class, 'leftOut'])
    ->name('projects.import.left-out');
Route::post('projects/import/{import}/run', [ImportController::class, 'run'])
    ->name('projects.import.run');
Route::delete('projects/import/{import}/run', [ImportController::class, 'undo'])
    ->name('projects.import.undo');

Route::post('projects/bulk', [BulkController::class, 'store'])->name('projects.bulk');
Route::post('projects/bulk/restore', [BulkController::class, 'restore'])
    ->name('projects.bulk.restore');

Route::post('project-views', [ProjectViewController::class, 'store'])->name('project-views.store');
Route::delete('project-views/{view}', [ProjectViewController::class, 'destroy'])
    ->name('project-views.destroy');

// A deleted project still opens, to offer Restore. ProjectPolicy says who can open and change each one.
Route::get('projects/{project}', [ProjectController::class, 'show'])
    ->withTrashed()
    ->middleware('can:view,project')
    ->name('projects.show');
Route::post('projects/{project}/restore', [RestoreController::class, 'store'])
    ->withTrashed()
    ->middleware('can:delete,project')
    ->name('projects.restore');

Route::middleware('can:view,project')->group(function () {
    Route::get('projects/{project}/activity', [ProjectController::class, 'activity'])
        ->name('projects.activity');
    Route::get('projects/{project}/files', [ProjectController::class, 'files'])
        ->name('projects.files');
    Route::get('projects/{project}/export', [ExportController::class, 'show'])
        ->name('projects.export');
    Route::post('projects/{project}/duplicate', [DuplicateController::class, 'store'])
        ->name('projects.duplicate');
    Route::post('projects/{project}/pin', [PinController::class, 'store'])->name('projects.pin');
    Route::delete('projects/{project}/pin', [PinController::class, 'destroy'])
        ->name('projects.unpin');
    // @kit teams
    Route::get('projects/{project}/members', [ProjectController::class, 'members'])
        ->name('projects.members');
    // @end
});

Route::middleware('can:update,project')->group(function () {
    Route::get('projects/{project}/edit', [ProjectController::class, 'edit'])
        ->name('projects.edit');
    Route::put('projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::patch('projects/{project}/status', [ProjectStatusController::class, 'update'])
        ->name('projects.status');
    Route::post('projects/{project}/archive', [ArchiveController::class, 'store'])
        ->name('projects.archive');
    Route::delete('projects/{project}/archive', [ArchiveController::class, 'destroy'])
        ->name('projects.unarchive');
    // @kit teams
    Route::post('projects/{project}/members', [ProjectMemberController::class, 'store'])
        ->name('projects.members.store');
    Route::delete('projects/{project}/members/{member}', [ProjectMemberController::class, 'destroy'])
        ->name('projects.members.destroy');
    Route::patch('projects/{project}/visibility', [ProjectMemberController::class, 'visibility'])
        ->name('projects.visibility');
    Route::post('projects/{project}/requests/{access}', [AccessRequestController::class, 'update'])
        ->name('projects.requests.update');
    Route::delete('projects/{project}/requests/{access}', [AccessRequestController::class, 'destroy'])
        ->name('projects.requests.destroy');
    // @end
});

Route::middleware('can:delete,project')->group(function () {
    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])
        ->name('projects.destroy');
    // @kit teams
    Route::patch('projects/{project}/owner', [ProjectMemberController::class, 'owner'])
        ->name('projects.owner');
    Route::post('projects/{project}/move', [MoveProjectController::class, 'store'])
        ->name('projects.move');
    // @end
});

// @kit teams
// "Ask for access" on the page for a project someone cannot open.
Route::post('projects/{project}/access', [AccessRequestController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('projects.access');

// @end
Route::scopeBindings()->group(function () {
    // Anyone who can open the project can comment on it and see its files.
    Route::middleware('can:view,project')->group(function () {
        Route::post('projects/{project}/comments', [CommentController::class, 'store'])
            ->name('projects.comments.store');
        Route::patch('projects/{project}/comments/{comment}', [CommentController::class, 'update'])
            ->name('projects.comments.update');
        Route::delete('projects/{project}/comments/{comment}', [CommentController::class, 'destroy'])
            ->name('projects.comments.destroy');

        // The media library on the Files tab. Each answers with JSON, except show, which sends the file.
        Route::get('projects/{project}/files/list', [FileController::class, 'index'])
            ->name('projects.files.index');
        Route::get('projects/{project}/files/{file}', [FileController::class, 'show'])
            ->name('projects.files.show');
    });

    Route::middleware('can:update,project')->group(function () {
        Route::post('projects/{project}/milestones', [MilestoneController::class, 'store'])
            ->name('projects.milestones.store');
        Route::patch('projects/{project}/milestones/{milestone}', [MilestoneController::class, 'update'])
            ->name('projects.milestones.update');
        Route::delete('projects/{project}/milestones/{milestone}', [MilestoneController::class, 'destroy'])
            ->name('projects.milestones.destroy');

        Route::post('projects/{project}/files', [FileController::class, 'store'])
            ->name('projects.files.store');
        Route::delete('projects/{project}/files', [FileController::class, 'destroy'])
            ->name('projects.files.destroy');
        Route::patch('projects/{project}/files/{file}', [FileController::class, 'update'])
            ->name('projects.files.update');
        Route::post('projects/{project}/files/{file}/replace', [FileController::class, 'replace'])
            ->name('projects.files.replace');
        Route::post('projects/{project}/files/{file}/restore', [FileController::class, 'restore'])
            ->name('projects.files.restore');
    });
});
