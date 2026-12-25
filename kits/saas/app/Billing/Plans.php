<?php

namespace App\Billing;

use RuntimeException;
use Carbon\CarbonImmutable;

/**
 * Every plan in config/billing.php.
 */
final class Plans
{
    /**
     * @return list<Plan>
     */
    public static function all(): array
    {
        /** @var array<string, array<string, mixed>> $plans */
        $plans = config('billing.plans', []);

        return array_map(fn (string $key): Plan => new Plan($key, $plans[$key]), array_keys($plans));
    }

    public static function find(string $key): ?Plan
    {
        /** @var array<string, mixed>|null $config */
        $config = config("billing.plans.{$key}");

        return is_array($config) ? new Plan($key, $config) : null;
    }

    /**
     * The plan of everyone who does not pay.
     */
    public static function free(): Plan
    {
        return self::find(config()->string('billing.free_plan')) ?? throw new RuntimeException('config/billing.php has no free_plan.');
    }

    /**
     * The plan new teams try without a card, while trial_days is more than 0.
     */
    public static function trial(): Plan
    {
        return self::find(config()->string('billing.trial_plan')) ?? self::free();
    }

    /**
     * When a trial that starts now ends, or null while trial_days is 0.
     */
    public static function trialEndsAt(): ?CarbonImmutable
    {
        $days = config()->integer('billing.trial_days');

        return $days > 0 ? CarbonImmutable::now()->addDays($days) : null;
    }

    /**
     * The plan and period a payment provider's price belongs to, such as [Pro, 'yearly'].
     *
     * @return array{0: Plan, 1: string}|null
     */
    public static function forPrice(string $id): ?array
    {
        foreach (self::all() as $plan) {
            foreach (['monthly', 'yearly'] as $period) {
                if ($plan->priceId($period) === $id) {
                    return [$plan, $period];
                }
            }
        }

        return null;
    }
}
