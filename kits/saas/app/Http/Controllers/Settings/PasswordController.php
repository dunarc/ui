<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\UpdatePassword;
use App\Http\Requests\Settings\SetPasswordRequest;
use App\Http\Requests\Settings\UpdatePasswordRequest;

class PasswordController extends Controller
{
    /**
     * Change password: the current one first.
     */
    public function update(UpdatePasswordRequest $request, UpdatePassword $update): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $update->handle($request, $user, $request->string('password')->toString(), $request->boolean('sign_out_others'));

        return back()->with('success', 'Password changed.');
    }

    /**
     * Set a password, for someone who has only signed in with Google or GitHub.
     */
    public function store(SetPasswordRequest $request, UpdatePassword $update): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $update->handle($request, $user, $request->string('password')->toString());

        return back()->with('success', 'Password set. You can sign in with your email now.');
    }
}
