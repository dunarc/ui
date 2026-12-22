<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Teams\TeamController;
use App\Http\Controllers\Teams\MemberController;
use App\Http\Controllers\Settings\EmailController;
use App\Http\Controllers\Teams\TeamLogoController;
use App\Http\Controllers\Settings\DeviceController;
use App\Http\Controllers\Teams\OwnershipController;
use App\Http\Controllers\Settings\AccountController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Teams\MembershipController;
use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\SettingsController;
use App\Http\Controllers\Settings\AppearanceController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\Settings\ProfilePhotoController;
use App\Http\Controllers\Settings\AuthenticatorController;
use App\Http\Controllers\Settings\NotificationPreferenceController;

// The settings dialog. Each section has its own address and opens over the page you came from.
// Two-factor sign-in on and off, its QR code and recovery codes use Fortify's routes under /user.
// routes/web.php loads this file inside the group for signed-in people.
Route::prefix('settings')
    ->name('settings.')
    ->group(function () {
        Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::post('profile/photo', [ProfilePhotoController::class, 'store'])->name('photo.store');
        Route::delete('profile/photo', [ProfilePhotoController::class, 'destroy'])
            ->name('photo.destroy');

        Route::post('email', [EmailController::class, 'store'])
            ->middleware('throttle:6,1')
            ->name('email.store');
        Route::post('email/resend', [EmailController::class, 'update'])
            ->middleware('throttle:6,1')
            ->name('email.resend');
        Route::delete('email', [EmailController::class, 'destroy'])->name('email.destroy');

        Route::put('password', [PasswordController::class, 'update'])
            ->middleware('throttle:6,1')
            ->name('password.update');
        Route::post('password', [PasswordController::class, 'store'])->name('password.store');

        Route::post('authenticator', [AuthenticatorController::class, 'store'])
            ->middleware('password.confirm')
            ->name('authenticator.store');
        Route::put('authenticator', [AuthenticatorController::class, 'update'])
            ->middleware(['password.confirm', 'throttle:6,1'])
            ->name('authenticator.update');

        Route::delete('devices/{key}', [DeviceController::class, 'destroy'])
            ->name('devices.destroy');
        Route::delete('devices', [DeviceController::class, 'destroyOthers'])
            ->name('devices.destroy-others');

        Route::patch('appearance', [AppearanceController::class, 'update'])
            ->name('appearance.update');
        Route::patch('notifications', [NotificationPreferenceController::class, 'update'])
            ->name('notifications.update');

        Route::delete('account', [AccountController::class, 'destroy'])
            ->middleware('throttle:6,1')
            ->name('account.destroy');
        // @kit teams

        // Settings › General and Members, for the team in the address.
        Route::patch('team', [TeamController::class, 'update'])->name('team.update');
        Route::delete('team', [TeamController::class, 'destroy'])
            ->middleware('throttle:6,1')
            ->name('team.destroy');
        Route::post('team/logo', [TeamLogoController::class, 'store'])->name('team.logo.store');
        Route::delete('team/logo', [TeamLogoController::class, 'destroy'])
            ->name('team.logo.destroy');
        Route::put('team/owner', [OwnershipController::class, 'update'])
            ->middleware('throttle:6,1')
            ->name('team.owner.update');
        Route::delete('team/membership', [MembershipController::class, 'destroy'])
            ->name('team.leave');

        Route::patch('members/{member}', [MemberController::class, 'update'])
            ->name('members.update');
        Route::delete('members/{member}', [MemberController::class, 'destroy'])
            ->name('members.destroy');

        Route::post('invitations', [TeamInvitationController::class, 'store'])
            ->middleware('throttle:20,1')
            ->name('invitations.store');
        Route::post('invitations/{invitation}/resend', [TeamInvitationController::class, 'resend'])
            ->middleware('throttle:20,1')
            ->name('invitations.resend');
        Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'destroy'])
            ->name('invitations.destroy');
        // @end

        Route::get('{section?}', [SettingsController::class, 'show'])->name('show');
    });
