<?php

namespace App\Actions\Demo;

use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Artisan;

class LoadDemoData
{
    /**
     * Fills the app with the sample team and its people. Running it again changes nothing.
     */
    public function handle(): void
    {
        Artisan::call('db:seed', [
            '--class' => DemoSeeder::class,
            '--force' => true,
        ]);
    }
}
