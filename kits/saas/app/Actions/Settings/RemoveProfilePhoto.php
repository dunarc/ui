<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Support\Facades\Storage;

/**
 * Goes back to initials.
 */
class RemoveProfilePhoto
{
    public function handle(User $user): void
    {
        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $user->update(['avatar_path' => null]);
    }
}
