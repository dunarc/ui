<?php

namespace App\Billing;

/**
 * One plan from config/billing.php: what it costs and what it allows.
 */
final readonly class Plan
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(public string $key, private array $config) {}

    public function name(): string
    {
        return is_string($this->config['name'] ?? null) ?
            $this->config['name'] :
            ucfirst($this->key);
    }

    public function blurb(): string
    {
        return is_string($this->config['blurb'] ?? null) ? $this->config['blurb'] : '';
    }

    /**
     * True for a plan with no price, such as Starter.
     */
    public function isFree(): bool
    {
        return $this->price('monthly') === null && $this->price('yearly') === null;
    }

    /**
     * A price for each seat, rather than one for the whole team.
     */
    public function perSeat(): bool
    {
        return ($this->config['per'] ?? 'team') === 'seat';
    }

    /**
     * What one payment costs, for a month or for the whole year, in the smallest unit of the currency. Per seat,
     * it is one seat's.
     */
    public function price(string $period): ?int
    {
        $price = $this->config[$period] ?? null;

        return is_array($price) && is_int($price['amount'] ?? null) ? $price['amount'] : null;
    }

    /**
     * The payment provider's id for the monthly or yearly price.
     */
    public function priceId(string $period): ?string
    {
        $price = $this->config[$period] ?? null;

        return is_array($price) && is_string($price['id'] ?? null) && $price['id'] !== '' ?
            $price['id'] :
            null;
    }

    /**
     * Whether the plan has something in its `allows` list, such as 'admins' or 'import'.
     */
    public function allows(string $feature): bool
    {
        $allows = $this->config['allows'] ?? [];

        return is_array($allows) && in_array($feature, $allows, true);
    }

    /**
     * The plan for the page: its name and what it allows, so pages can leave out what it does not include.
     *
     * @return array{key: string, name: string, allows: list<string>}
     */
    public function toPage(): array
    {
        $allows = $this->config['allows'] ?? [];

        return [
            'key'    => $this->key,
            'name'   => $this->name(),
            'allows' => is_array($allows) ?
                array_values(array_filter($allows, is_string(...))) :
                [],
        ];
    }

    /**
     * A number from `limits`, such as 'projects'. Null means there is no limit.
     */
    public function limit(string $name): ?int
    {
        $limits = $this->config['limits'] ?? [];
        $value = is_array($limits) ? ($limits[$name] ?? null) : null;

        return is_int($value) ? $value : null;
    }

    /**
     * The file storage in gigabytes, for a number of seats. Null means there is no limit.
     */
    public function storageGb(int $seats): ?int
    {
        $perSeat = $this->limit('storage_gb_per_seat');

        return $perSeat !== null ? $perSeat * max(1, $seats) : $this->limit('storage_gb');
    }

    /**
     * One payment for a number of seats: the plan's price for each seat, or its one price.
     */
    public function total(string $period, int $seats): int
    {
        $price = $this->price($period) ?? 0;

        return $this->perSeat() ? $price * max(1, $seats) : $price;
    }

    /**
     * The plan as a card on the plans page, in the shape XPlanCards takes.
     *
     * @return array<string, mixed>
     */
    public function toCard(): array
    {
        $features = $this->config['features'] ?? [];
        $title = $this->config['features_title'] ?? null;
        $card = [
            'id'            => $this->key,
            'name'          => $this->name(),
            'description'   => $this->blurb(),
            'perSeat'       => $this->perSeat(),
            'featuresTitle' => is_string($title) ? $title : null,
            'features'      => is_array($features) ?
                array_values(array_filter($features, is_string(...))) :
                [],
        ];

        if ($this->isFree()) {
            return [
                ...$card,
                'price'   => [
                    'month' => 0,
                    'year'  => 0,
                ],
                'summary' => $this->freeSummary(),
            ];
        }

        return [
            ...$card,
            'price' => array_filter([
                'month' => $this->price('monthly'),
                'year'  => $this->price('yearly'),
            ], is_int(...)),
        ];
    }

    /**
     * "Up to 3 members and 5 projects", under a free plan's price.
     */
    private function freeSummary(): string
    {
        $members = $this->limit('members');
        $projects = $this->limit('projects');
        $parts = array_filter([
            $members !== null ? "Up to {$members} members" : null,
            $projects !== null ? "{$projects} projects" : null,
        ]);

        return implode(' and ', $parts);
    }
}
