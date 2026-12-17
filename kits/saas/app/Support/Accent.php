<?php

namespace App\Support;

/**
 * The accent colour someone picks in Settings › Appearance. resources/js/composables/useAppearance.ts does the same in the browser.
 */
final class Accent
{
    /**
     * Dark text on a light accent and white on a dark one, so button labels stay readable.
     */
    public static function foreground(string $hex): string
    {
        [$red, $green, $blue] = array_map(
            fn (string $pair): float => self::linear(hexdec($pair) / 255),
            str_split(ltrim($hex, '#'), 2),
        );

        $luminance = 0.2126 * $red + 0.7152 * $green + 0.0722 * $blue;

        return $luminance > 0.36 ? '#121211' : '#ffffff';
    }

    private static function linear(float $channel): float
    {
        return $channel <= 0.04045 ? $channel / 12.92 : (($channel + 0.055) / 1.055) ** 2.4;
    }
}
