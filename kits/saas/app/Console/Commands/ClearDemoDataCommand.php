<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Actions\Demo\RemoveDemoData;
use Illuminate\Console\ConfirmableTrait;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:demo:clear {--force : Clear it in production too}')]
#[Description('Remove the sample projects from every account, keeping everything people made')]
class ClearDemoDataCommand extends Command
{
    use ConfirmableTrait;

    public function handle(RemoveDemoData $removeDemoData): int
    {
        if (! $this->confirmToProceed()) {
            return self::FAILURE;
        }

        $removed = $removeDemoData->handle();

        $this->components->info($removed === 0 ? 'There was no demo data to remove.' : "Removed {$removed} demo projects.");

        return self::SUCCESS;
    }
}
