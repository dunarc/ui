<?php

namespace App\Webhooks;

use LogicException;
use Carbon\CarbonInterface;
use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * What the webhook inbox needs to know about one service: how to check its signature, how to tell its events apart,
 * and how to handle one. config/webhooks.php names a handler for each service. An arriving event is read from the whole
 * request, as some services put its type or id in a header.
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
     * Throws when the service did not sign the request.
     */
    abstract public function verify(Request $request): void;

    /**
     * The service's own id for the event, so it is handled once however many times it arrives.
     */
    abstract public function id(Request $request): string;

    /**
     * Such as invoice.paid.
     */
    abstract public function type(Request $request): string;

    /**
     * Handles a stored event. Throws when it could not, so the job tries again.
     */
    abstract public function handle(WebhookEvent $event): void;

    /**
     * When it happened at the service, which can be before it arrives.
     */
    public function occurredAt(Request $request): ?CarbonInterface
    {
        return null;
    }

    /**
     * Who or what it is about, such as a customer, a person being verified or an order. The events of one subject are
     * handled one at a time, oldest first. Null when their order does not matter.
     */
    public function subject(Request $request): ?string
    {
        return null;
    }

    /**
     * Headers that prove who the service is with a fixed secret. They are never kept, whatever config/webhooks.php says.
     *
     * @return list<string>
     */
    public function secretHeaders(): array
    {
        return [];
    }

    /**
     * What the service sent, from JSON or a form. Anything else, such as XML, is kept whole under "body".
     *
     * @return array<string, mixed>
     */
    public function payload(Request $request): array
    {
        $body = $request->getContent();
        $json = json_decode($body, true);

        if (is_array($json)) {
            return $json;
        }

        $form = $request->request->all();

        return $form === [] && $body !== '' ? ['body' => $body] : $form;
    }

    /**
     * For a service whose secret is not in .env, so its signature can't be checked. That is fine while building the
     * app. In production anyone could send a made-up event, so it is refused, and the service sends it again later.
     */
    protected function allowUnsigned(string $key): void
    {
        if (! app()->isProduction()) {
            return;
        }

        Log::error("A webhook was refused, because {$key} is missing from .env.");

        throw new AccessDeniedHttpException("{$key} is missing from .env.");
    }

    /**
     * A stored event as the JSON request a package's own webhook controller expects.
     */
    protected function requestFor(WebhookEvent $event): Request
    {
        $server = ['CONTENT_TYPE' => 'application/json'];

        return Request::create('/', 'POST', server: $server, content: (string) json_encode($event->payload));
    }
}
