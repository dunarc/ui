<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Signs out everywhere but here.
 */
class SignOutOtherDevices
{
    public function __construct(private ForgetRememberedDevices $forget) {}

    public function handle(Request $request, User $user): void
    {
        if (config('session.driver') === 'database') {
            DB::connection(config('session.connection'))
                ->table(config('session.table', 'sessions'))
                ->where('user_id', $user->getAuthIdentifier())
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }

        $this->forget->handle($request, $user);
    }
}
