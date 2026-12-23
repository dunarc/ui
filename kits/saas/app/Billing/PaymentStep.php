<?php

namespace App\Billing;

use Inertia\Inertia;
use Illuminate\Contracts\Support\Responsable;
use Symfony\Component\HttpFoundation\Response;

/**
 * Where someone goes to pay or to add a card: the provider's own page, such as Stripe Checkout, or the provider's
 * overlay over the page they are on, such as Paddle's or Lemon Squeezy's. The overlay's settings reach the page as
 * flash data, and resources/js/components/billing/PaymentOverlay.vue opens it.
 */
final readonly class PaymentStep implements Responsable
{
    /**
     * @param  array<string, mixed>|null  $overlay
     */
    private function __construct(
        public ?string $url,
        public ?array $overlay,
    ) {}

    public static function page(string $url): self
    {
        return new self($url, null);
    }

    /**
     * @param  string  $provider  Whose script opens the overlay: paddle or lemon.
     * @param  string  $waiting  Shown while the page waits, such as "Waiting for Paddle to confirm the payment".
     * @param  string  $done  Where the page goes once the provider says it is paid.
     * @param  array<string, mixed>  $settings  What the provider's script opens the overlay with.
     */
    public static function overlay(string $provider, string $waiting, string $done, array $settings): self
    {
        return new self(null, [
            'provider' => $provider,
            'waiting'  => $waiting,
            'done'     => $done,
            'settings' => $settings,
        ]);
    }

    public function toResponse($request): Response
    {
        if ($this->url !== null) {
            return Inertia::location($this->url);
        }

        Inertia::flash('payment', $this->overlay);

        return back();
    }
}
