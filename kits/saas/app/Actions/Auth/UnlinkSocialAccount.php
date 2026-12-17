<?php

namespace App\Actions\Auth;

use App\Models\User;
use App\Models\SocialAccount;
use App\Support\LinkedAccounts;
use Illuminate\Validation\ValidationException;

/**
 * Unlinks Google or GitHub, while another way to sign in remains.
 */
class UnlinkSocialAccount
{
    /**
     * @throws ValidationException when it is their only way in
     */
    public function handle(User $user, SocialAccount $account): void
    {
        if (! LinkedAccounts::canUnlink($user, $account)) {
            throw ValidationException::withMessages(['account' => 'Set a password first, so you can still get in.']);
        }

        $account->delete();
    }
}
