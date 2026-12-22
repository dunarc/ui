<?php

namespace App\Support;

use App\Models\User;
use App\Models\SocialAccount;

/**
 * The Google and GitHub accounts that sign someone in, for Settings › Security.
 */
final class LinkedAccounts
{
    /**
     * @return array<int, array{id: int|string, provider: array{value: string, label: string}, handle: string|null, linkedAt: string|null}>
     */
    public static function for(User $user): array
    {
        return SocialAccount::query()
            ->whereBelongsTo($user)
            ->oldest()
            ->get()
            ->map(fn (SocialAccount $account): array => [
                'id'       => $account->id,
                'provider' => [
                    'value' => $account->provider->value,
                    'label' => $account->provider->label(),
                ],
                'handle'   => $account->email ?? $account->name,
                'linkedAt' => $account->created_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }

    /**
     * Whether they can still sign in once this account is unlinked: with a password, or with another provider.
     */
    public static function canUnlink(User $user, SocialAccount $account): bool
    {
        return $user->hasPassword() || SocialAccount::query()->whereBelongsTo($user)->whereKeyNot($account->getKey())->exists();
    }
}
