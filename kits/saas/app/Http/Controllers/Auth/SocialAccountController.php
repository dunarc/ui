<?php

namespace App\Http\Controllers\Auth;

use Throwable;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Enums\SocialProvider;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\RedirectResponse;
use App\Actions\Auth\SignInWithProvider;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\RedirectResponse as ExternalRedirect;

class SocialAccountController extends Controller
{
    /**
     * Sends the person to the provider to sign in.
     */
    public function redirect(SocialProvider $provider): RedirectResponse|ExternalRedirect
    {
        if (! $provider->configured()) {
            return to_route('login')->with('error', "Signing in with {$provider->label()} is not set up yet. Add its client ID and secret to .env.");
        }

        return Socialite::driver($provider->value)->redirect();
    }

    /**
     * Where the provider sends the person back.
     */
    public function callback(Request $request, SocialProvider $provider, SignInWithProvider $signIn): RedirectResponse
    {
        try {
            $account = Socialite::driver($provider->value)->user();
        } catch (Throwable) {
            return to_route('login')->with('error', "We could not sign you in with {$provider->label()}. Try again.");
        }

        return $signIn->handle($request, $provider, $account);
    }

    /**
     * Asks for the password of the account that already has this email.
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $pending = $this->pending($request);

        if (! $pending) {
            return to_route('login');
        }

        return Inertia::render('auth/ConnectAccount', [
            'provider' => [
                'value' => $pending['provider']->value,
                'label' => $pending['provider']->label(),
            ],
            'email'    => $pending['email'],
            'name'     => $pending['name'],
            'nickname' => $pending['nickname'],
            'avatar'   => $pending['avatar'],
        ]);
    }

    /**
     * Links the provider once the password is right, then signs in.
     */
    public function store(Request $request, SignInWithProvider $signIn): RedirectResponse
    {
        $pending = $this->pending($request);

        if (! $pending) {
            return to_route('login');
        }

        $request->validate(['password' => ['required', 'string']]);

        $user = User::query()->where('email', $pending['email'])->first();

        if (! $user || ! Hash::check($request->string('password')->toString(), $user->password)) {
            throw ValidationException::withMessages(['password' => 'That password is not right.']);
        }

        $signIn->link($user, $pending['provider'], [
            'provider_id' => $pending['provider_id'],
            'email'       => $pending['email'],
            'name'        => $pending['name'],
            'avatar'      => $pending['avatar'],
        ]);

        $request->session()->forget('social.pending');

        return $signIn->signIn($request, $user);
    }

    /**
     * The account waiting to be linked, kept in the session by the callback.
     *
     * @return array{provider: SocialProvider, provider_id: string, email: string, name: ?string, nickname: ?string, avatar: ?string}|null
     */
    private function pending(Request $request): ?array
    {
        $pending = $request->session()->get('social.pending');
        $provider = is_array($pending) ?
            SocialProvider::tryFrom((string) ($pending['provider'] ?? '')) :
            null;

        if (! is_array($pending) || ! $provider) {
            return null;
        }

        return [
            'provider'    => $provider,
            'provider_id' => (string) $pending['provider_id'],
            'email'       => (string) $pending['email'],
            'name'        => $pending['name'] ?? null,
            'nickname'    => $pending['nickname'] ?? null,
            'avatar'      => $pending['avatar'] ?? null,
        ];
    }
}
