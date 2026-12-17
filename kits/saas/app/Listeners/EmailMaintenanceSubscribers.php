<?php

namespace App\Listeners;

use App\Support\MaintenancePlan;
use App\Models\MaintenanceSubscriber;
use App\Notifications\BackFromMaintenance;
use Illuminate\Support\Facades\Notification;
use Illuminate\Foundation\Events\MaintenanceModeDisabled;

/**
 * When `php artisan up` runs, emails everyone who asked and forgets the maintenance plan.
 */
class EmailMaintenanceSubscribers
{
    public function handle(MaintenanceModeDisabled $event): void
    {
        MaintenancePlan::forget();

        MaintenanceSubscriber::query()->each(function (MaintenanceSubscriber $subscriber) {
            Notification::route('mail', $subscriber->email)->notify(new BackFromMaintenance);
            $subscriber->delete();
        });
    }
}
