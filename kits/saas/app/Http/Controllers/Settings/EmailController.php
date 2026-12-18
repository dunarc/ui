<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\ConfirmEmailChange;
use App\Actions\Settings\RequestEmailChange;
use Illuminate\Validation\ValidationException;
use App\Http\Requests\Settings\ChangeEmailRequest;

/**
 * "Change email" in Settings › Profile. The new address waits until the link sent to it is opened.
 */
class EmailController extends Controller
{
    public function store(ChangeEmailRequest $request, RequestEmailChange $change): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $change->handle($user, $request->string('email')->toString());

        return back()->with('success', 'Check your new inbox for the link.');
    }

    /**
     * Send again.
     */
    public function update(Request $request, RequestEmailChange $change): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->pending_email) {
            $change->handle($user, $user->pending_email);
        }

        return back()->with('success', 'We sent the link again.');
    }

    /**
     * Cancel: the waiting address is forgotten, and its link stops working.
     */
    public function destroy(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->update(['pending_email' => null]);

        return back();
    }

    /**
     * The link in the email.
     */
    public function verify(Request $request, string $hash, ConfirmEmailChange $confirm): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! $user->pending_email || ! hash_equals(sha1($user->pending_email), $hash)) {
            return redirect($this->profile($user))->with('error', 'That link is for an address you are no longer changing to.');
        }

        try {
            $confirm->handle($user);
        } catch (ValidationException $exception) {
            return redirect($this->profile($user))->with('error', $exception->getMessage());
        }

        return redirect($this->profile($user))->with('success', 'Your email is changed.');
    }

    /**
     * Settings › Profile. The link in the email opens outside any team, so it goes to the one they had open.
     */
    private function profile(User $user): string
    {
        $parameters = ['section' => 'profile'];
        // @kit teams
        $parameters['team'] = $user->homeTeam()?->slug;
        // @end

        return route('settings.show', $parameters);
    }
}
