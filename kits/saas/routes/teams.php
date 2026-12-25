<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Teams\TeamController;
use App\Http\Controllers\Teams\InvitationController;
use App\Http\Controllers\Teams\TeamAddressController;

// What belongs to the account rather than to one team. The pages of a team are in routes/web.php.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::post('teams', [TeamController::class, 'store'])->name('teams.store');
    // Whether an address is free, while it is typed.
    Route::get('teams/address', TeamAddressController::class)
        ->middleware('throttle:60,1')
        ->name('teams.address');
});

// The link in an invite email. Someone who is not signed in yet sees how to sign in or sign up first.
Route::get('invites/{token}', [InvitationController::class, 'show'])
    ->middleware('throttle:30,1')
    ->name('invites.show');
Route::post('invites/{token}', [InvitationController::class, 'accept'])
    ->middleware(['auth', 'throttle:10,1'])
    ->name('invites.accept');
