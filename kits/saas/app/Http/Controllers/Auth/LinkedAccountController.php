<?php

namespace App\Http\Controllers\Auth;

use App\Models\User;
use Illuminate\Http\Request;
use App\Models\SocialAccount;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Auth\UnlinkSocialAccount;

/**
 * "Unlink" under Linked accounts in Settings › Security.
 */
class LinkedAccountController extends Controller
{
    public function destroy(Request $request, SocialAccount $account, UnlinkSocialAccount $unlink): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_unless($account->user()->is($user), 404);

        $unlink->handle($user, $account);

        return back()->with('success', "{$account->provider->label()} is unlinked.");
    }
}
