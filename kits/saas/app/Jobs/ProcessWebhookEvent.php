<?php

namespace App\Jobs;

use Throwable;
use DateTimeInterface;
use App\Models\WebhookEvent;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use App\Actions\Webhooks\HandleWebhookEvent;
use Illuminate\Queue\Middleware\WithoutOverlapping;

/**
 * Handles one kept webhook event. One customer's events run one at a time, oldest first. It tries again with the
 * waits in config/webhooks.php, and once the tries run out the event is marked failed, to replay with
 * `php artisan app:webhooks:replay`.
 */
class ProcessWebhookEvent implements ShouldQueue
{
    use Queueable;

    public int $maxExceptions;

    public function __construct(public WebhookEvent $event)
    {
        $this->maxExceptions = max(1, (int) config('webhooks.tries', 5));
        $this->onQueue(config('webhooks.queue'));
    }

    /**
     * Waiting for another event of the same customer is not a failure, so the job counts exceptions, not tries.
     */
    public function retryUntil(): DateTimeInterface
    {
        return now()->addDay();
    }

    /**
     * @return list<int>
     */
    public function backoff(): array
    {
        return array_values(array_map(intval(...), (array) config('webhooks.backoff', [10])));
    }

    /**
     * @return list<object>
     */
    public function middleware(): array
    {
        if ($this->runsAtOnce() || $this->event->customer === null) {
            return [];
        }

        $lock = (new WithoutOverlapping("webhooks:{$this->event->source}:{$this->event->customer}"))
            ->releaseAfter(5)
            ->expireAfter(120);

        return [$lock];
    }

    public function handle(HandleWebhookEvent $handleEvent): void
    {
        // An older event of the same customer goes first, so a change never lands before what it changes.
        if (! $this->runsAtOnce() && $this->event->waitsForAnOlderOne()) {
            $this->release(3);

            return;
        }

        $handleEvent->handle($this->event);
    }

    public function failed(?Throwable $exception): void
    {
        $this->event->forceFill([
            'failed_at' => now(),
            'error'     => $exception?->getMessage() ?? $this->event->error,
        ])->save();
    }

    /**
     * On the sync queue there is no other worker to wait for, and a job put back is never run.
     */
    private function runsAtOnce(): bool
    {
        return ($this->connection ?? config('queue.default')) === 'sync';
    }
}
