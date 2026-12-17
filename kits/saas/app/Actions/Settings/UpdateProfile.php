<?php

namespace App\Actions\Settings;

use App\Models\User;

/**
 * Saves the fields of Settings › Profile. The email changes through its own link, in RequestEmailChange.
 */
class UpdateProfile
{
    /**
     * @param  array<string, mixed>  $fields  job_title, phone and timezone, each empty or a string
     */
    public function handle(User $user, string $name, array $fields): void
    {
        $user->update([
            'name'      => $name,
            'job_title' => $fields['job_title'] ?? null,
            'phone'     => $fields['phone'] ?? null,
            'timezone'  => $fields['timezone'] ?? null,
        ]);
    }
}
