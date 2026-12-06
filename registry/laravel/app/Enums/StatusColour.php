<?php

namespace App\Enums;

enum StatusColour: string
{
    case Success = 'success';
    case Warning = 'warning';
    case Danger = 'danger';
    case Info = 'info';
    case Neutral = 'neutral';
}
