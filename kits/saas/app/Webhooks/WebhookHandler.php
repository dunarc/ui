<?php

namespace App\Webhooks;

use LogicException;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;

/**
 * What the webhook inbox needs to know about one service: how to check its signature, how to tell its events apart,
 * and how to handle one. config/webhooks.php names a handler for each service.
 */
abstract class WebhookHandler
{
    /**
     * The handler for a source in config/webhooks.php.
     */
    public static function for(string $source): self
    {
        $class = config("webhooks.sources.{$source}.handler");

        if (! is_string($class) || ! is_subclass_of($class, self::class)) {
            throw new LogicException("config/webhooks.php has no handler for the webhook source \"{$source}\".");
        }

        /** @var self */
        return app($class);
    }

    /**
     * Throws when the service did not sign the request. Until its secret is in .env nothing is checked, as the
     * service's own package does.
     */
    abstract public function verify(Request $request): void;

    /**
     * The service's own id for the event, so it is handled once however many times it arrives.
     *
     * @param  array<string, mixed>  $payload
     */
    abstract public function id(array $payload, string $body): string;

    /**
     * Such as invoice.paid.
     *
     * @param  array<string, mixed>  $payload
     */
    abstract public function type(array $payload): string;

    /**
     * When it happened at the service, which can be before it arrives.
     *
     * @param  array<string, mixed>  $payload
     */
    abstract public function occurredAt(array $payload): ?CarbonInterface;

    /**
     * The service's customer it is about. The events of one customer are handled one at a time, oldest first.
     *
     * @param  array<string, mixed>  $payload
     */
    abstract public function customer(array $payload): ?string;

    /**
     * Handles a stored event. Throws when it could not, so the job tries again.
     *
     * @param  array<string, mixed>  $payload
     */
    abstract public function handle(array $payload): void;

    /**
     * The event as the request its package's controller expects.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function request(array $payload): Request
    {
        $server = ['CONTENT_TYPE' => 'application/json'];

        return Request::create('/', 'POST', server: $server, content: (string) json_encode($payload));
    }
}
