<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\DeleteAccount;
use App\Http\Requests\Settings\DeleteAccountRequest;

class AccountController extends Controller
{
    public function destroy(DeleteAccountRequest $request, DeleteAccount $delete): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        // @kit billing
        // Before signing out, as a plan that can't be cancelled keeps the account.
        $delete->endPlans($user);
        // @end
        Auth::guard('web')->logout();
        $delete->handle($user);

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login')->with('success', 'Your account is deleted.');
    }
}
