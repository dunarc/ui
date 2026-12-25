<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Support\MaintenancePlan;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:maintenance:plan
    {message? : One sentence on what is happening, such as "We are moving to faster servers."}
    {--step=* : A step of the work, in order. Give it once for each step}
    {--next : Mark the step in progress as done}
    {--progress= : How far the step in progress is, from 0 to 100}')]
#[Description('Say what the maintenance page shows: the reason, the steps and how far along they are')]
class MaintenancePlanCommand extends Command
{
    public function handle(): int
    {
        if ($this->argument('message') !== null || $this->option('step') !== []) {
            MaintenancePlan::start($this->argument('message'), array_values($this->option('step')));
        }

        if ($this->option('next') && ! MaintenancePlan::next()) {
            $this->components->warn('Every step is done already.');
        }

        if ($this->option('progress') !== null) {
            MaintenancePlan::progress((int) $this->option('progress'));
        }

        $plan = MaintenancePlan::current();

        $this->components->info($plan['message'] ?? 'No reason given. The page says the app is getting an upgrade.');
        $this->table(['Step', 'State'], array_map(fn (array $step) => [$step['label'], $step['state'] === 'now' && $plan['progress'] !== null ? "now, {$plan['progress']}%" : $step['state']], $plan['steps']));

        if (! app()->maintenanceMode()->active()) {
            $this->components->warn('The app is not down yet. Run php artisan down --retry=1200 to say it is back in about 20 minutes.');
        }

        return self::SUCCESS;
    }
}
