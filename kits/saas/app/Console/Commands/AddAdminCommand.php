<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Actions\Admin\AddAdmin;
use Illuminate\Console\Command;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:admin:add {email : The email of an account that has signed up}')]
#[Description('Let someone open the owner admin at /admin. The first one is the app owner')]
class AddAdminCommand extends Command
{
    public function handle(AddAdmin $addAdmin): int
    {
        $email = (string) $this->argument('email');
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->components->error("There is no account with the email {$email}. Sign up with it first, then run this again.");

            return self::FAILURE;
        }

        $admin = $addAdmin->handle($user);
        $role = $admin->isOwner() ? 'the app owner' : 'an admin';

        $this->components->info("{$user->name} is {$role}. The owner admin is at ".url('/admin').'.');

        if (! $user->hasTwoFactor()) {
            $this->components->warn('It opens once two-factor sign-in is on, in Settings › Security.');
        }

        return self::SUCCESS;
    }
}
