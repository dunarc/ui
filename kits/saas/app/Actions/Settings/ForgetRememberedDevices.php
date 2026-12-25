<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Http\Request;

/**
 * "Keep me signed in" uses one token per account, so a device signed out by hand would sign itself back in.
 * A new token ends that for every other device. This one keeps its cookie.
 */
class ForgetRememberedDevices
{
    public function __construct(private KeepThisDeviceRemembered $keep) {}

    public function handle(Request $request, User $user): void
    {
        $user->setRememberToken(Str::random(60));
        $user->save();

        $this->keep->handle($request, $user);
    }
}
