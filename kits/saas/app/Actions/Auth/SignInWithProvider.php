<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Enums\SocialProvider;
use App\Models\SocialAccount;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Auth\Events\Registered;
use Laravel\Socialite\Two\User as OAuthUser;
use Laravel\Socialite\Contracts\User as ProviderUser;
use Laravel\Fortify\Events\TwoFactorAuthenticationChallenged;

/**
 * Signs a person in with an account at a provider, such as Google.
 */
class SignInWithProvider
{
    /**
     * A linked account signs its user in. A new email makes a new user.
     * An email that already has an account is never linked on its own: the person enters that account's password first.
     */
    public function handle(Request $request, SocialProvider $provider, ProviderUser $account): RedirectResponse
    {
        $linked = SocialAccount::query()
            ->where('provider', $provider)
            ->where('provider_id', (string) $account->getId())
            ->first();

        if ($linked) {
            $linked->update($this->details($account));

            return $this->signIn($request, $linked->user);
        }

        $email = $account->getEmail();

        if (blank($email)) {
            return to_route('login')->with('error', "Your {$provider->label()} account did not share an email address, so we could not sign you in with it.");
        }

        if (User::query()->where('email', $email)->exists()) {
            $request->session()->put('social.pending', [
                'provider'    => $provider->value,
                'provider_id' => (string) $account->getId(),
                'email'       => $email,
                'name'        => $account->getName(),
                'nickname'    => $account->getNickname(),
                'avatar'      => $account->getAvatar(),
            ]);

            return to_route('social.connect');
        }

        $user = DB::transaction(function () use ($provider, $account, $email): User {
            // The provider has checked the email. The password is random, so nobody can use it until they set their own.
            $user = User::create([
                'name'              => $account->getName() ?: $account->getNickname() ?: Str::before($email, '@'),
                'email'             => $email,
                'password'          => Str::password(64),
                'email_verified_at' => now(),
            ]);

            $this->link($user, $provider, $this->details($account));

            return $user;
        });

        event(new Registered($user));

        return $this->signIn($request, $user);
    }

    /**
     * Links an account at a provider to a user.
     *
     * @param  array<string, mixed>  $details
     */
    public function link(User $user, SocialProvider $provider, array $details): SocialAccount
    {
        return SocialAccount::create([
            ...$details,
            'user_id'  => $user->id,
            'provider' => $provider,
        ]);
    }

    /**
     * Signs the user in, or asks for their two-factor code first, as signing in with a password does.
     */
    public function signIn(Request $request, User $user): RedirectResponse
    {
        if (filled($user->two_factor_secret) && filled($user->two_factor_confirmed_at)) {
            $request->session()->put([
                'login.id'       => $user->getKey(),
                'login.remember' => true,
            ]);

            TwoFactorAuthenticationChallenged::dispatch($user);

            return to_route('two-factor.login');
        }

        Auth::login($user, remember: true);

        $request->session()->regenerate();

        return redirect()->intended(config()->string('fortify.home'));
    }

    /**
     * What is kept from the provider. Tokens let the app call the provider's API later.
     *
     * @return array<string, mixed>
     */
    private function details(ProviderUser $account): array
    {
        $oauth = $account instanceof OAuthUser;

        return [
            'provider_id'   => (string) $account->getId(),
            'email'         => $account->getEmail(),
            'name'          => $account->getName(),
            'avatar'        => $account->getAvatar(),
            'token'         => $oauth ? $account->token : null,
            'refresh_token' => $oauth ? $account->refreshToken : null,
            'expires_at'    => $oauth && $account->expiresIn ?
                now()->addSeconds((int) $account->expiresIn) :
                null,
        ];
    }
}
