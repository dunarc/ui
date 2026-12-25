<?php

namespace App\Billing;

use Throwable;
use RuntimeException;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

/**
 * A payment that did not go through, or a provider that could not be reached. The page shows the message as a
 * toast. When the bank asks the person to confirm the payment, they go to the provider's page for that instead.
 */
final class PaymentProblem extends RuntimeException
{
    public ?string $confirmUrl = null;

    /**
     * A call to the payment provider that failed. While APP_DEBUG is on, the provider's own reason follows the
     * message, so whoever is setting the app up sees what to fix. People using the app never see it.
     */
    public static function because(string $message, string $provider, Throwable $reason): self
    {
        if (config('app.debug')) {
            $message .= " {$provider} says: {$reason->getMessage()}";
        }

        return new self($message, previous: $reason);
    }

    public static function confirm(string $url): self
    {
        $problem = new self('Your bank asks you to confirm this payment.');
        $problem->confirmUrl = $url;

        return $problem;
    }

    public function render(Request $request): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'message'    => $this->getMessage(),
                'confirmUrl' => $this->confirmUrl,
            ], 422);
        }

        return $this->confirmUrl !== null ?
            redirect()->away($this->confirmUrl) :
            back()->with('error', $this->getMessage());
    }
}
