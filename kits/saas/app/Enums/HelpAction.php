<?php

namespace App\Enums;

/**
 * What an admin can do for whoever pays, from their panel in the owner admin. Refunds are on each payment.
 */
enum HelpAction: string
{
    case Retry = 'retry';
    case MoreTime = 'more-time';
    case Discount = 'discount';
    case Cancel = 'cancel';
}
