<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Actions\Settings\UpdateProfile;
use App\Http\Requests\Settings\UpdateProfileRequest;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request, UpdateProfile $update): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $update->handle($user, $request->string('name')->toString(), $request->safe()->only(['job_title', 'phone', 'timezone']));

        // The save bar under the form says it is saved.
        return back();
    }
}
