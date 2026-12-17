<?php

use Illuminate\Support\Str;

return [

    /*
    |--------------------------------------------------------------------------
    | Project keys
    |--------------------------------------------------------------------------
    |
    | Projects are numbered within an account and shown with this in front,
    | such as HAL-142. It is made from the app's name unless you set
    | PROJECT_PREFIX.
    |
    */

    'prefix' => env('PROJECT_PREFIX', Str::upper(Str::substr(preg_replace('/[^A-Za-z]/', '', (string) env('APP_NAME')) ?: 'Projects', 0, 3))),

];
