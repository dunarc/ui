<?php

namespace App\Actions\Fortify;

use App\Models\User;
use App\Support\InvitationData;
use Illuminate\Validation\Rule;
use App\Actions\Teams\CreateTeam;
use Illuminate\Support\Facades\Hash;
use App\Actions\Teams\AcceptInvitation;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     *
     * @throws ValidationException
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            'name'  => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            // One password field with a show button, so there is no repeat to confirm.
            'password' => ['required', 'string', Password::default()],
        ])->validate();

        $user = User::create([
            'name'                => $input['name'],
            'email'               => $input['email'],
            'password'            => Hash::make($input['password']),
            'password_changed_at' => now(),
        ]);
        // @kit teams

        // Someone who came from an invite joins that team, and the invite confirms their email. Everyone else gets a team of their own.
        $invitation = InvitationData::fromSession();

        if ($invitation && InvitationData::belongsTo($invitation, $user)) {
            app(AcceptInvitation::class)->handle($invitation, $user);
            InvitationData::forget();
        } else {
            app(CreateTeam::class)->personal($user);
        }
        // @end

        return $user;
    }
}
