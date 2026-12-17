<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\RemoveProfilePhoto;
use App\Actions\Settings\UpdateProfilePhoto;
use App\Http\Requests\Settings\UpdateProfilePhotoRequest;

class ProfilePhotoController extends Controller
{
    public function store(UpdateProfilePhotoRequest $request, UpdateProfilePhoto $update): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $update->handle($user, $request->file('photo'));

        return back()->with('success', 'Photo saved.');
    }

    public function destroy(Request $request, RemoveProfilePhoto $remove): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $remove->handle($user);

        return back()->with('success', 'Photo removed.');
    }
}
