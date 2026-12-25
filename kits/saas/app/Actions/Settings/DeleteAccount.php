<?php

namespace App\Actions\Settings;

use App\Models\Team;
use App\Models\User;
use App\Enums\TeamRole;
use App\Actions\Teams\DeleteTeam;
use Illuminate\Support\Facades\DB;
use App\Actions\Teams\RemoveMember;
use App\Notifications\AccountDeleted;
use Illuminate\Support\Facades\Storage;
use App\Actions\Teams\TransferOwnership;
use Illuminate\Support\Facades\Notification;

/**
 * Removes the account, its photo, its sessions and its linked accounts, then says so by email.
 */
class DeleteAccount
{
    public function handle(User $user): void
    {
        $email = $user->email;
        // @kit teams

        // Teams with other people in them stay, with the projects this person owned there.
        foreach ($user->teams as $team) {
            $this->leaveTeam($team, $user);
        }
        // @end

        DB::transaction(function () use ($user): void {
            if (config('session.driver') === 'database') {
                DB::connection(config('session.connection'))
                    ->table(config('session.table', 'sessions'))
                    ->where('user_id', $user->getAuthIdentifier())
                    ->delete();
            }

            $user->notifications()->delete();

            // Linked accounts go with the user, through their foreign key.
            $user->delete();
        });

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        Notification::route('mail', $email)->notify(new AccountDeleted);
    }
    // @kit teams

    /**
     * A team of theirs alone goes with them. One they own goes to its first admin, or else its first member.
     */
    private function leaveTeam(Team $team, User $user): void
    {
        $others = $team->members()->whereKeyNot($user->id)->orderByPivot('created_at')->get();

        if ($others->isEmpty()) {
            app(DeleteTeam::class)->handle($team, $user);

            return;
        }

        $heir = $team->owner();

        if ($user->owns($team)) {
            $heir = $team->members()
                ->wherePivot('role', TeamRole::Admin->value)
                ->orderByPivot('created_at')
                ->first() ?? $others->first();
            app(TransferOwnership::class)->handle($team, $user, $heir);
        }

        app(RemoveMember::class)->handle($team, $user, $heir ?? $others->first());
    }
    // @end
}
