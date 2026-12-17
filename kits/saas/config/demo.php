<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Demo data
    |--------------------------------------------------------------------------
    |
    | The overview's "Load demo data" card, and the routes behind it. It is on
    | only while the app runs on your own computer, so nobody can fill a live
    | app with sample projects. `php artisan app:demo:load` works anywhere.
    |
    */

    'enabled' => (bool) env('DEMO_DATA', env('APP_ENV', 'production') === 'local'),

];
