<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * What the maintenance page says about the work: one sentence, the steps and how far along it is.
 *
 * `php artisan app:maintenance:plan` writes it to storage/framework/maintenance.json, and `php artisan up`
 * removes it. Without it the page still shows, with the time from `php artisan down --retry`.
 */
class MaintenancePlan
{
    public static function path(): string
    {
        return storage_path('framework/maintenance.json');
    }

    /**
     * @return array{message: ?string, steps: list<array{label: string, state: string, at: ?string}>, progress: ?int, startedAt: ?string, backAt: ?string}
     */
    public static function current(): array
    {
        $plan = self::read();
        $started = isset($plan['started_at']) ?
            Carbon::parse($plan['started_at']) :
            self::downSince();
        $retry = (int) (app()->maintenanceMode()->active() ? (app()->maintenanceMode()->data()['retry'] ?? 0) : 0);

        $steps = [];
        $current = null;

        foreach ($plan['steps'] ?? [] as $index => $step) {
            $done = $step['done_at'] ?? null;

            if ($done === null && $current === null) {
                $current = $index;
            }

            $steps[] = [
                'label' => $step['label'],
                'state' => $done !== null ? 'done' : ($current === $index ? 'now' : 'next'),
                'at'    => $done,
            ];
        }

        return [
            'message'   => $plan['message'] ?? null,
            'steps'     => $steps,
            'progress'  => $current === null ? null : ($plan['progress'] ?? null),
            'startedAt' => $started?->toIso8601String(),
            'backAt'    => $started && $retry > 0 ?
                $started->copy()->addSeconds($retry)->toIso8601String() :
                null,
        ];
    }

    /**
     * @param  list<string>  $steps
     */
    public static function start(?string $message, array $steps): void
    {
        self::write([
            'message'    => $message,
            'started_at' => now()->toIso8601String(),
            'steps'      => array_map(fn (string $label) => [
                'label'   => $label,
                'done_at' => null,
            ], $steps),
            'progress'   => null,
        ]);
    }

    /** Marks the step in progress as done. Returns false when every step was done already. */
    public static function next(): bool
    {
        $plan = self::read();

        foreach ($plan['steps'] ?? [] as $index => $step) {
            if (($step['done_at'] ?? null) === null) {
                $plan['steps'][$index]['done_at'] = now()->toIso8601String();
                $plan['progress'] = null;
                self::write($plan);

                return true;
            }
        }

        return false;
    }

    public static function progress(int $percent): void
    {
        $plan = self::read();
        $plan['progress'] = max(0, min(100, $percent));
        self::write($plan);
    }

    public static function forget(): void
    {
        @unlink(self::path());
    }

    /** @return array<string, mixed> */
    private static function read(): array
    {
        $json = is_file(self::path()) ? file_get_contents(self::path()) : false;

        return is_string($json) ? (array) json_decode($json, true) : [];
    }

    /** @param  array<string, mixed>  $plan */
    private static function write(array $plan): void
    {
        file_put_contents(self::path(), json_encode($plan, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    /** When `php artisan down` ran, from the file it leaves. */
    private static function downSince(): ?Carbon
    {
        $file = storage_path('framework/down');

        return is_file($file) ? Carbon::createFromTimestamp((int) filemtime($file)) : null;
    }
}
