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

    /*
    |--------------------------------------------------------------------------
    | Colours
    |--------------------------------------------------------------------------
    |
    | Each new project takes the next of these, for its square and its dot
    | in the side menu. They read well on white and in the dark theme.
    |
    */

    'colours' => ['#1F6FCF', '#00876C', '#C9541A', '#5B3FD0', '#B4235F'],

    /*
    |--------------------------------------------------------------------------
    | Deleted projects
    |--------------------------------------------------------------------------
    |
    | How many days a deleted project can still be restored. After that,
    | `php artisan model:prune` removes it for good, with its milestones
    | and activity. routes/console.php runs it every day.
    |
    */

    'keep_deleted_days' => (int) env('PROJECT_KEEP_DELETED_DAYS', 30),

    /*
    |--------------------------------------------------------------------------
    | Files
    |--------------------------------------------------------------------------
    |
    | Files on a project are private: they are kept on this disk under
    | projects/{id} and only reach people who can open the project. The
    | largest upload is in megabytes; PHP's upload_max_filesize and
    | post_max_size must allow it too.
    |
    */

    'files' => [
        'disk'   => env('PROJECT_FILES_DISK', 'local'),
        'max_mb' => (int) env('PROJECT_FILE_MAX_MB', 50),
    ],

];
