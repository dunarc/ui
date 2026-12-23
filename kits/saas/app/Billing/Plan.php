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
     * The amount for one month or one year, in the smallest unit of the currency. Per seat, it is one seat's.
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
}
