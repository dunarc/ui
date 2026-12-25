<?php

namespace App\Support;

/**
 * Names a browser from its user agent, such as "iPhone · Safari", for the list of signed-in devices.
 */
final class Device
{
    /**
     * @return array{name: string, kind: 'phone'|'computer'}
     */
    public static function describe(?string $agent): array
    {
        $agent ??= '';
        $system = self::system($agent);
        $browser = self::browser($agent);

        return [
            'name' => $browser ? "{$system} · {$browser}" : $system,
            'kind' => in_array($system, ['iPhone', 'Android'], true) ? 'phone' : 'computer',
        ];
    }

    private static function system(string $agent): string
    {
        return match (true) {
            str_contains($agent, 'iPhone')    => 'iPhone',
            str_contains($agent, 'iPad')      => 'iPad',
            str_contains($agent, 'Android')   => 'Android',
            str_contains($agent, 'CrOS')      => 'Chromebook',
            str_contains($agent, 'Macintosh') => 'Mac',
            str_contains($agent, 'Windows')   => 'Windows',
            str_contains($agent, 'Linux')     => 'Linux',
            default                           => 'Unknown device',
        };
    }

    private static function browser(string $agent): ?string
    {
        return match (true) {
            str_contains($agent, 'Edg/')           => 'Edge',
            str_contains($agent, 'OPR/')           => 'Opera',
            str_contains($agent, 'SamsungBrowser') => 'Samsung Internet',
            str_contains($agent, 'Firefox/')       => 'Firefox',
            str_contains($agent, 'Chrome/')        => 'Chrome',
            str_contains($agent, 'Safari/')        => 'Safari',
            default                                => null,
        };
    }
}
