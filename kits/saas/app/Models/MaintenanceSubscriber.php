<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Database\Factories\MaintenanceSubscriberFactory;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Someone who asked, on the maintenance page, for one email when the app is back.
 */
#[Guarded(['id'])]
class MaintenanceSubscriber extends Model
{
    /** @use HasFactory<MaintenanceSubscriberFactory> */
    use HasFactory;
}
