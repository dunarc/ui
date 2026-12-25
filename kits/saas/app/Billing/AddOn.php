<?php

namespace App\Billing;

/**
 * One add-on from config/billing.php, paid for once, such as more storage.
 */
final readonly class AddOn
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(public string $key, private array $config) {}

    /**
     * @return list<self>
     */
    public static function all(): array
    {
        /** @var array<string, array<string, mixed>> $addOns */
        $addOns = config('billing.add_ons', []);

        return array_map(fn (string $key): self => new self($key, $addOns[$key]), array_keys($addOns));
    }

    public static function find(string $key): ?self
    {
        /** @var array<string, mixed>|null $config */
        $config = config("billing.add_ons.{$key}");

        return is_array($config) ? new self($key, $config) : null;
    }

    /**
     * The add-on a payment provider's price belongs to, or null for any other price.
     */
    public static function forPrice(string $id): ?self
    {
        return collect(self::all())->first(fn (self $addOn): bool => $addOn->priceId() === $id);
    }

    public function name(): string
    {
        return is_string($this->config['name'] ?? null) ? $this->config['name'] : ucfirst($this->key);
    }

    public function note(): string
    {
        return is_string($this->config['note'] ?? null) ? $this->config['note'] : '';
    }

    /**
     * What one costs, in the smallest unit of the currency.
     */
    public function amount(): int
    {
        return is_int($this->config['amount'] ?? null) ? $this->config['amount'] : 0;
    }

    /**
     * The payment provider's id for its price.
     */
    public function priceId(): ?string
    {
        $id = $this->config['id'] ?? null;

        return is_string($id) && $id !== '' ? $id : null;
    }

    /**
     * Gigabytes of storage that each one adds, or 0.
     */
    public function storageGb(): int
    {
        return is_int($this->config['storage_gb'] ?? null) ? $this->config['storage_gb'] : 0;
    }

    /**
     * Whether more than one can be bought at a time, such as several blocks of storage.
     */
    public function many(): bool
    {
        return ($this->config['many'] ?? false) === true;
    }

    /**
     * "100 GB more storage × 2" on the invoice.
     */
    public function describe(int $quantity): string
    {
        return $quantity > 1 ? "{$this->name()} × {$quantity}" : $this->name();
    }

    /**
     * @return array{key: string, name: string, note: string, amount: int, storageGb: int, many: bool}
     */
    public function toPage(): array
    {
        return [
            'key'       => $this->key,
            'name'      => $this->name(),
            'note'      => $this->note(),
            'amount'    => $this->amount(),
            'storageGb' => $this->storageGb(),
            'many'      => $this->many(),
        ];
    }
}
