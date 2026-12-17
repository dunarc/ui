<?php

namespace App\Actions\Settings;

use App\Models\User;

/**
 * Merges choices into the account's preferences, such as the theme under `appearance`.
 */
class SavePreferences
{
    /**
     * @param  'appearance'|'notifications'  $group
     * @param  array<string, mixed>  $values
     */
    public function handle(User $user, string $group, array $values): void
    {
        $preferences = $user->preferences ?? [];
        $preferences[$group] = array_replace_recursive($preferences[$group] ?? [], $values);

        $user->update(['preferences' => $preferences]);
    }
}
