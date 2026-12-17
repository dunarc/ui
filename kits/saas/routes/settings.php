<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Settings\EmailController;
use App\Http\Controllers\Settings\DeviceController;
use App\Http\Controllers\Settings\AccountController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\SettingsController;
use App\Http\Controllers\Settings\AppearanceController;
use App\Http\Controllers\Settings\ProfilePhotoController;
use App\Http\Controllers\Settings\AuthenticatorController;
use App\Http\Controllers\Settings\NotificationPreferenceController;

// The settings dialog. Each section has its own address and opens over the page you came from.
// Two-factor sign-in on and off, its QR code and recovery codes use Fortify's routes under /user.
Route::middleware(['auth', 'verified'])->prefix('settings')->name('settings.')->group(function () {
    Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('profile/photo', [ProfilePhotoController::class, 'store'])->name('photo.store');
    Route::delete('profile/photo', [ProfilePhotoController::class, 'destroy'])->name('photo.destroy');

    Route::post('email', [EmailController::class, 'store'])->middleware('throttle:6,1')->name('email.store');
    Route::post('email/resend', [EmailController::class, 'update'])->middleware('throttle:6,1')->name('email.resend');
    Route::delete('email', [EmailController::class, 'destroy'])->name('email.destroy');
    Route::get('email/verify/{hash}', [EmailController::class, 'verify'])->middleware('signed')->name('email.verify');

    Route::put('password', [PasswordController::class, 'update'])->middleware('throttle:6,1')->name('password.update');
    Route::post('password', [PasswordController::class, 'store'])->name('password.store');

    Route::post('authenticator', [AuthenticatorController::class, 'store'])->middleware('password.confirm')->name('authenticator.store');
    Route::put('authenticator', [AuthenticatorController::class, 'update'])->middleware(['password.confirm', 'throttle:6,1'])->name('authenticator.update');

    Route::delete('devices/{key}', [DeviceController::class, 'destroy'])->name('devices.destroy');
    Route::delete('devices', [DeviceController::class, 'destroyOthers'])->name('devices.destroy-others');

    Route::patch('appearance', [AppearanceController::class, 'update'])->name('appearance.update');
    Route::patch('notifications', [NotificationPreferenceController::class, 'update'])->name('notifications.update');

    Route::delete('account', [AccountController::class, 'destroy'])->middleware('throttle:6,1')->name('account.destroy');

    Route::get('{section?}', [SettingsController::class, 'show'])->name('show');
});
