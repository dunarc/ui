<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use App\Notifications\AccountDeleted;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Notification;

/**
 * Removes the account, its photo, its sessions and its linked accounts, then says so by email.
 */
class DeleteAccount
{
    public function handle(User $user): void
    {
        $email = $user->email;

        DB::transaction(function () use ($user): void {
            if (config('session.driver') === 'database') {
                DB::connection(config('session.connection'))
                    ->table(config('session.table', 'sessions'))
                    ->where('user_id', $user->getAuthIdentifier())
                    ->delete();
            }

            $user->notifications()->delete();

            // Linked accounts go with the user, through their foreign key.
            $user->delete();
        });

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        Notification::route('mail', $email)->notify(new AccountDeleted);
    }
}
