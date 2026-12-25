<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use App\Support\SettingsData;
use Illuminate\Support\Facades\DB;

/**
 * Signs out one device from the list in Settings › Security.
 */
class SignOutDevice
{
    public function __construct(private ForgetRememberedDevices $forget) {}

    /**
     * @return bool whether a device had that key
     */
    public function handle(Request $request, User $user, string $key): bool
    {
        $sessions = DB::connection(config('session.connection'))
            ->table(config('session.table', 'sessions'));

        $id = $sessions->clone()
            ->where('user_id', $user->getAuthIdentifier())
            ->where('id', '!=', $request->session()->getId())
            ->pluck('id')
            ->first(fn (string $id): bool => hash_equals(SettingsData::deviceKey($id), $key));

        if ($id === null) {
            return false;
        }

        $sessions->clone()->where('id', $id)->delete();
        $this->forget->handle($request, $user);

        return true;
    }
}
