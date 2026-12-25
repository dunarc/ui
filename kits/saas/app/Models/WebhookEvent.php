<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Database\Factories\WebhookEventFactory;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * One event a service sent to a webhook, such as Stripe's invoice.paid. It is kept before it is handled, so nothing
 * is lost once the service hears back. Handled events go after the days in config/webhooks.php; failed ones stay.
 *
 * @property string $source
 * @property string $event_id
 * @property string $type
 * @property string|null $subject Who or what it is about, such as a customer or a person being verified.
 * @property array<string, mixed> $payload
 * @property array<string, string>|null $headers
 * @property Carbon|null $occurred_at
 * @property int $attempts
 * @property Carbon|null $processed_at
 * @property Carbon|null $failed_at
 * @property string|null $error
 * @property Carbon $created_at
 */
#[Guarded(['id'])]
class WebhookEvent extends Model
{
    /** @use HasFactory<WebhookEventFactory> */
    use HasFactory;

    use MassPrunable;

    public function isProcessed(): bool
    {
        return $this->processed_at !== null;
    }

    public function hasFailed(): bool
    {
        return $this->failed_at !== null;
    }

    /**
     * An older event of the same subject that is still waiting, which goes first. One that already failed a try is
     * not waited for: it may take many minutes, or never work, and the newer events must not stop with it.
     */
    public function waitsForAnOlderOne(): bool
    {
        if ($this->subject === null || $this->occurred_at === null) {
            return false;
        }

        return static::query()
            ->whereKeyNot($this->getKey())
            ->where('source', $this->source)
            ->where('subject', $this->subject)
            ->whereNull('processed_at')
            ->whereNull('failed_at')
            ->whereNull('error')
            ->where('occurred_at', '<', $this->occurred_at)
            ->exists();
    }

    /**
     * Handled events older than the days in config/webhooks.php. Failed ones stay until they are replayed.
     *
     * @return Builder<self>
     */
    public function prunable(): Builder
    {
        $days = config('webhooks.delete_after_days');

        if ($days === null || $days === '') {
            return self::query()->whereRaw('1 = 0');
        }

        return self::query()
            ->whereNull('failed_at')
            ->where('processed_at', '<', now()->subDays((int) $days));
    }

    /**
     * @param  Builder<self>  $query
     */
    #[Scope]
    protected function failed(Builder $query): void
    {
        $query->whereNotNull('failed_at');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payload'      => 'array',
            'headers'      => 'array',
            'attempts'     => 'integer',
            'occurred_at'  => 'datetime',
            'processed_at' => 'datetime',
            'failed_at'    => 'datetime',
        ];
    }
}
