<?php

namespace Database\Factories;

use App\Models\WebhookEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WebhookEvent>
 */
class WebhookEventFactory extends Factory
{
    /**
     * An event that arrived and waits to be handled.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $id = 'evt_'.fake()->unique()->bothify('????????????????');
        $payload = [
            'id'   => $id,
            'type' => 'invoice.paid',
        ];

        return [
            'source'      => 'stripe',
            'event_id'    => $id,
            'type'        => 'invoice.paid',
            'customer'    => 'cus_'.fake()->bothify('??????????'),
            'payload'     => $payload,
            'occurred_at' => now(),
        ];
    }

    public function processed(): static
    {
        return $this->state(fn () => [
            'attempts'     => 1,
            'processed_at' => now(),
        ]);
    }

    public function failed(string $error = 'No such customer.'): static
    {
        return $this->state(fn () => [
            'attempts'  => 5,
            'failed_at' => now(),
            'error'     => $error,
        ]);
    }
}
