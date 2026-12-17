<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Actions\Demo\LoadDemoData;
use Illuminate\Console\ConfirmableTrait;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:demo:load {--force : Load it in production too}')]
#[Description('Fill the app with sample people and data, to see it working')]
class LoadDemoDataCommand extends Command
{
    use ConfirmableTrait;

    public function handle(LoadDemoData $loadDemoData): int
    {
        if (! $this->confirmToProceed()) {
            return self::FAILURE;
        }

        $loadDemoData->handle();

        $this->components->info('Demo data loaded. Sign in as amara@halcyon.studio with the password "password".');

        return self::SUCCESS;
    }
}
