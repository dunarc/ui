<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Keeps a new profile photo on the public disk, and removes the one before it.
 */
class UpdateProfilePhoto
{
    public function handle(User $user, UploadedFile $photo): void
    {
        $previous = $user->avatar_path;

        $user->update(['avatar_path' => $photo->store('avatars', 'public')]);

        if ($previous) {
            Storage::disk('public')->delete($previous);
        }
    }
}
