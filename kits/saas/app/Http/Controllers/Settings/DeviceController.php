<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\SignOutDevice;
use App\Actions\Settings\SignOutOtherDevices;

/**
 * "Where you are signed in" in Settings › Security.
 */
class DeviceController extends Controller
{
    public function destroy(Request $request, string $key, SignOutDevice $signOut): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_unless($signOut->handle($request, $user, $key), 404);

        return back()->with('success', 'Signed out.');
    }

    public function destroyOthers(Request $request, SignOutOtherDevices $signOut): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $signOut->handle($request, $user);

        return back()->with('success', 'Signed out everywhere else.');
    }
}
