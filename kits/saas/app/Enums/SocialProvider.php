<?php

namespace App\Enums;

/**
 * The providers people can sign in with. Each needs its keys in config/services.php.
 * To add one, add a case here, its keys there, and its button in SocialButtons.vue.
 */
enum SocialProvider: string
{
    case Google = 'google';
    case GitHub = 'github';

    /**
     * The name people see.
     */
    public function label(): string
    {
        return match ($this) {
            self::Google => 'Google',
            self::GitHub => 'GitHub',
        };
    }

    /**
     * Whether its keys are in .env.
     */
    public function configured(): bool
    {
        return filled(config("services.{$this->value}.client_id")) && filled(config("services.{$this->value}.client_secret"));
    }
}
