<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\NotificationController;
// @kit social
use App\Http\Controllers\Auth\SocialAccountController;

// @end

// There is no public page yet, so the address of the app opens the overview, or sign-in first.
Route::redirect('/', '/overview');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('overview', 'Overview')->name('overview');

    Route::get('notifications/{notification}/open', [NotificationController::class, 'open'])->name('notifications.open');
    Route::post('notifications/read', [NotificationController::class, 'readAll'])->name('notifications.read');
});

// @kit social
Route::middleware('guest')->group(function () {
    Route::get('auth/{provider}/redirect', [SocialAccountController::class, 'redirect'])->name('social.redirect');
    Route::get('auth/{provider}/callback', [SocialAccountController::class, 'callback'])->name('social.callback');
    Route::get('auth/connect', [SocialAccountController::class, 'show'])->name('social.connect');
    Route::post('auth/connect', [SocialAccountController::class, 'store'])->middleware('throttle:6,1')->name('social.connect.store');
});
// @end
