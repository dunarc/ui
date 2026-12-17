<?php

namespace App\Actions\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use Laravel\Fortify\Fortify;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;

/**
 * Checks a code from the new app, then makes its secret the one sign-in asks for. The recovery codes stay the same.
 */
class FinishAuthenticatorReplacement
{
    public function __construct(private TwoFactorAuthenticationProvider $provider) {}

    /**
     * @throws ValidationException when the code is wrong or no replacement was started
     */
    public function handle(Request $request, User $user, string $code): void
    {
        $pending = $request->session()->get('two_factor.replacing');
        $secret = is_string($pending) ? Fortify::currentEncrypter()->decrypt($pending) : null;

        if (! is_string($secret) || ! $this->provider->verify($secret, $code)) {
            $name = config('app.name');

            throw ValidationException::withMessages(['code' => "That code did not work. Use the newest code under {$name} in your app."]);
        }

        $user->forceFill([
            'two_factor_secret'       => Fortify::currentEncrypter()->encrypt($secret),
            'two_factor_confirmed_at' => now(),
        ])->save();

        $request->session()->forget('two_factor.replacing');
    }
}
