<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Database\Seeders\DemoSeeder;
use App\Actions\Demo\LoadDemoData;
use Illuminate\Console\ConfirmableTrait;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:demo:load
    {--user= : The email of the account to fill. Leave it out for the sample account}
    {--force : Load it in production too}')]
#[Description('Fill an account with sample projects, to see the app working')]
class LoadDemoDataCommand extends Command
{
    use ConfirmableTrait;

    public function handle(LoadDemoData $loadDemoData): int
    {
        if (! $this->confirmToProceed()) {
            return self::FAILURE;
        }

        $email = $this->option('user');
        $user = is_string($email) ?
            User::query()->where('email', $email)->first() :
            DemoSeeder::account();

        if (! $user) {
            $this->components->error("There is no account with the email {$email}. Sign up with it first, then run this again.");
            $this->components->info('Or leave out --user to load it into a sample account, '.DemoSeeder::ACCOUNT['email'].', with the password "password".');

            return self::FAILURE;
        }

        $bar = $this->output->createProgressBar(count(DemoSeeder::PROJECTS) * 2);

        foreach ($loadDemoData->handle($user) as $progress) {
            $bar->setProgress($progress['step'] === 'activity' ? $progress['total'] + $progress['done'] : $progress['done']);
        }

        $bar->finish();
        $this->newLine(2);

        $this->components->info(is_string($email)
            ? "Demo data loaded into {$user->email}. Remove it with php artisan app:demo:clear."
            : 'Demo data loaded. Sign in as '.DemoSeeder::ACCOUNT['email'].' with the password "password".');

        return self::SUCCESS;
    }
}
