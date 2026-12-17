<?php

namespace App\Actions\Settings;

use App\Models\User;
use App\Notifications\VerifyNewEmail;
use Illuminate\Support\Facades\Notification;

/**
 * Keeps a new address waiting, and sends it a link. Sign-in keeps using the old one until the link is opened.
 */
class RequestEmailChange
{
    public function handle(User $user, string $email): void
    {
        $user->update(['pending_email' => $email]);

        Notification::route('mail', $email)->notify(new VerifyNewEmail($user));
    }
}
