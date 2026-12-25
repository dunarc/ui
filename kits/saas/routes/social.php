<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LinkedAccountController;
use App\Http\Controllers\Auth\SocialAccountController;

// Sign in with Google or GitHub. A first sign-in with an email that has an account asks for its password once.
Route::middleware('guest')->group(function () {
    Route::get('auth/{provider}/redirect', [SocialAccountController::class, 'redirect'])
        ->name('social.redirect');
    Route::get('auth/{provider}/callback', [SocialAccountController::class, 'callback'])
        ->name('social.callback');
    Route::get('auth/connect', [SocialAccountController::class, 'show'])->name('social.connect');
    Route::post('auth/connect', [SocialAccountController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('social.connect.store');
});

// Unlink in Settings › Security, while another way to sign in remains.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('settings/linked-accounts/{account}', [LinkedAccountController::class, 'destroy'])
        ->name('settings.linked-accounts.destroy');
});
