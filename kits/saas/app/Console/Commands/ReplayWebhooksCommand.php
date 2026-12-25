<?php

namespace App\Console\Commands;

use App\Models\WebhookEvent;
use Illuminate\Console\Command;
use App\Jobs\ProcessWebhookEvent;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:webhooks:replay {event? : The id of one kept event} {--failed : Every event that failed}')]
#[Description('Handle kept webhook events again, such as the ones that failed while a bug was being fixed')]
class ReplayWebhooksCommand extends Command
{
    public function handle(): int
    {
        $id = $this->argument('event');

        if ($id === null && ! $this->option('failed')) {
            $this->components->error('Name an event, or pass --failed to replay every event that failed.');

            return self::FAILURE;
        }

        $events = $id !== null
            ? WebhookEvent::query()->whereKey($id)->get()
            : WebhookEvent::query()->failed()->oldest('occurred_at')->get();

        if ($events->isEmpty()) {
            $this->components->info($id !== null ? "There is no kept event {$id}." : 'No events failed.');

            return $id !== null ? self::FAILURE : self::SUCCESS;
        }

        foreach ($events as $event) {
            $event->forceFill([
                'processed_at' => null,
                'failed_at'    => null,
                'error'        => null,
            ])->save();

            ProcessWebhookEvent::dispatch($event);
        }

        $this->components->info(trans_choice('{1} Sent :count event to be handled again.|[2,*] Sent :count events to be handled again.', $events->count()));

        return self::SUCCESS;
    }
}
