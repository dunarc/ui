<?php

namespace App\Http\Controllers\Webhooks;

use Throwable;
use Illuminate\Http\Request;
use App\Webhooks\WebhookHandler;
use App\Jobs\ProcessWebhookEvent;
use App\Actions\Webhooks\StoreWebhookEvent;
use Symfony\Component\HttpFoundation\Response;

/**
 * Every webhook in config/webhooks.php. It checks the signature, keeps the event and answers at once; a queued job
 * handles it. An event that arrives again is answered the same way and not handled twice.
 */
class WebhookController
{
    public function __invoke(Request $request, StoreWebhookEvent $storeEvent): Response
    {
        $source = (string) $request->route('source');
        $handler = WebhookHandler::for($source);

        $handler->verify($request);

        $event = $storeEvent->handle($source, $handler, $request);

        if ($event !== null) {
            try {
                ProcessWebhookEvent::dispatch($event);
            } catch (Throwable $exception) {
                // On the sync queue the job runs here. The event is kept with its error, and the service has done its part.
                report($exception);
            }
        }

        return response('Webhook received.');
    }
}
