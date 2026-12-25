<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\HelpController;
use App\Http\Controllers\Admin\NoteController;
use App\Http\Controllers\Admin\TeamController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\AuditController;
use App\Http\Controllers\Admin\RefundController;
use App\Http\Controllers\Admin\SearchController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Admin\AdminRoleController;
use App\Http\Controllers\Admin\TwoFactorController;
use App\Http\Controllers\Admin\SuspensionController;
use App\Http\Controllers\Admin\ImpersonationController;
use App\Http\Controllers\Admin\PasswordResetController;

// The owner admin, for the people in the admins table. They need two-factor sign-in on, and give their password
// again every few hours (config/auth.php's password_timeout). Every change here goes in the audit log.
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'verified', 'admin', 'password.confirm'])
    ->group(function () {
        Route::get('/', [OverviewController::class, 'index'])->name('home');
        Route::get('export', [OverviewController::class, 'export'])->name('export');

        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::get('users/export', [UserController::class, 'export'])->name('users.export');
        Route::get('users/{user}', [UserController::class, 'show'])->name('users.show');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        Route::post('users/{user}/suspension', [SuspensionController::class, 'store'])
            ->name('users.suspension.store');
        Route::delete('users/{user}/suspension', [SuspensionController::class, 'destroy'])
            ->name('users.suspension.destroy');
        Route::post('users/{user}/password-reset', [PasswordResetController::class, 'store'])
            ->middleware('throttle:6,1')
            ->name('users.password-reset');
        Route::delete('users/{user}/two-factor', [TwoFactorController::class, 'destroy'])
            ->name('users.two-factor.destroy');
        Route::post('users/{user}/admin', [AdminRoleController::class, 'store'])
            ->name('users.admin.store');
        Route::delete('users/{user}/admin', [AdminRoleController::class, 'destroy'])
            ->name('users.admin.destroy');
        Route::post('users/{user}/impersonation', [ImpersonationController::class, 'store'])
            ->name('users.impersonation.store');
        Route::post('users/{user}/notes', [NoteController::class, 'store'])
            ->name('users.notes.store');

        // @kit teams
        Route::get('teams', [TeamController::class, 'index'])->name('teams.index');
        // @end
        // @kit billing
        Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
        Route::get('payments/export', [PaymentController::class, 'export'])->name('payments.export');
        Route::post('payments/{invoice}/refund', [RefundController::class, 'store'])->name('payments.refund');
        // Whoever pays: a team, or a person without teams.
        Route::post('payers/{payer}/help', [HelpController::class, 'store'])->name('payers.help');
        // @end

        Route::get('audit', [AuditController::class, 'index'])->name('audit');
        Route::get('search', SearchController::class)->name('search');
    });

// "Back to admin" on the bar. It is outside /admin, as the person signed in then is not an admin.
Route::post('impersonation/stop', [ImpersonationController::class, 'destroy'])
    ->middleware('auth')
    ->name('impersonation.stop');
