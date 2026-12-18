<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Invites
    |--------------------------------------------------------------------------
    |
    | How many days the link in an invite email works. After that, an owner
    | or admin can send it again from Settings › Members.
    |
    */

    'invite_days' => 7,

    /*
    |--------------------------------------------------------------------------
    | Old addresses
    |--------------------------------------------------------------------------
    |
    | A team's address is the first part of every page's address, such as
    | halcyon.app/halcyon-studio/projects. After it changes, the old one
    | sends people to the new one for this many days, and nobody else can
    | take it until then.
    |
    */

    'old_address_days' => 30,

    /*
    |--------------------------------------------------------------------------
    | Words the app keeps
    |--------------------------------------------------------------------------
    |
    | No team can have these as its address, because the app's own pages,
    | or pages it may have later, use them. Every address the app has that
    | does not start with a team is kept too, without being listed here.
    |
    */

    'reserved' => [
        'about', 'account', 'admin', 'api', 'app', 'assets', 'auth', 'billing', 'blog', 'build', 'dashboard', 'docs',
        'help', 'home', 'invites', 'login', 'logout', 'new', 'pricing', 'privacy', 'register', 'security', 'settings',
        'signup', 'static', 'status', 'storage', 'support', 'team', 'teams', 'terms', 'www',
    ],

];
